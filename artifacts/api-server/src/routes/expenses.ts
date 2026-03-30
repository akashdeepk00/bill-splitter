import { Router, type IRouter } from "express";
import { db, expensesTable, expenseSplitsTable, membersTable, projectMembersTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";

const router: IRouter = Router();

router.get("/projects/:projectId/expenses", async (req, res) => {
  try {
    const projectId = parseInt(req.params.projectId);
    if (isNaN(projectId)) return res.status(400).json({ error: "Invalid project ID" });

    const expenseRows = await db
      .select({
        id: expensesTable.id,
        projectId: expensesTable.projectId,
        description: expensesTable.description,
        amount: expensesTable.amount,
        paidById: expensesTable.paidById,
        paidByName: membersTable.name,
        createdAt: expensesTable.createdAt,
      })
      .from(expensesTable)
      .leftJoin(membersTable, eq(membersTable.id, expensesTable.paidById))
      .where(eq(expensesTable.projectId, projectId))
      .orderBy(expensesTable.createdAt);

    const expenseIds = expenseRows.map((e) => e.id);
    let splitsMap: Record<number, number[]> = {};
    if (expenseIds.length > 0) {
      const splits = await db
        .select()
        .from(expenseSplitsTable)
        .where(sql`${expenseSplitsTable.expenseId} = ANY(ARRAY[${sql.join(expenseIds.map((id) => sql`${id}`), sql`, `)}]::int[])`);
      for (const split of splits) {
        if (!splitsMap[split.expenseId]) splitsMap[split.expenseId] = [];
        splitsMap[split.expenseId].push(split.memberId);
      }
    }

    const expenses = expenseRows.map((e) => ({
      ...e,
      amount: parseFloat(e.amount as unknown as string),
      splitAmong: splitsMap[e.id] ?? [],
    }));

    res.json(expenses);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/projects/:projectId/expenses", async (req, res) => {
  try {
    const projectId = parseInt(req.params.projectId);
    if (isNaN(projectId)) return res.status(400).json({ error: "Invalid project ID" });

    const { description, amount, paidById, splitAmong } = req.body;
    if (!description || !amount || !paidById || !Array.isArray(splitAmong) || splitAmong.length === 0) {
      return res.status(400).json({ error: "description, amount, paidById and splitAmong are required" });
    }

    const [expense] = await db
      .insert(expensesTable)
      .values({
        projectId,
        description: description.trim(),
        amount: String(parseFloat(amount)),
        paidById,
      })
      .returning();

    await db.insert(expenseSplitsTable).values(
      splitAmong.map((memberId: number) => ({ expenseId: expense.id, memberId }))
    );

    const [payer] = await db.select().from(membersTable).where(eq(membersTable.id, paidById));

    res.status(201).json({
      ...expense,
      amount: parseFloat(expense.amount as unknown as string),
      paidByName: payer?.name ?? "",
      splitAmong,
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/projects/:projectId/expenses/:expenseId", async (req, res) => {
  try {
    const projectId = parseInt(req.params.projectId);
    const expenseId = parseInt(req.params.expenseId);
    if (isNaN(expenseId) || isNaN(projectId)) return res.status(400).json({ error: "Invalid ID" });

    const { description, amount, paidById, splitAmong } = req.body;
    if (!description || !amount || !paidById || !Array.isArray(splitAmong) || splitAmong.length === 0) {
      return res.status(400).json({ error: "description, amount, paidById and splitAmong are required" });
    }

    const [expense] = await db
      .update(expensesTable)
      .set({ description: description.trim(), amount: String(parseFloat(amount)), paidById })
      .where(eq(expensesTable.id, expenseId))
      .returning();

    if (!expense) return res.status(404).json({ error: "Expense not found" });

    await db.delete(expenseSplitsTable).where(eq(expenseSplitsTable.expenseId, expenseId));
    await db.insert(expenseSplitsTable).values(
      splitAmong.map((memberId: number) => ({ expenseId, memberId }))
    );

    const [payer] = await db.select().from(membersTable).where(eq(membersTable.id, paidById));
    res.json({
      ...expense,
      amount: parseFloat(expense.amount as unknown as string),
      paidByName: payer?.name ?? "",
      splitAmong,
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/projects/:projectId/expenses/:expenseId", async (req, res) => {
  try {
    const expenseId = parseInt(req.params.expenseId);
    if (isNaN(expenseId)) return res.status(400).json({ error: "Invalid expense ID" });
    await db.delete(expensesTable).where(eq(expensesTable.id, expenseId));
    res.status(204).send();
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/projects/:projectId/settlements", async (req, res) => {
  try {
    const projectId = parseInt(req.params.projectId);
    if (isNaN(projectId)) return res.status(400).json({ error: "Invalid project ID" });

    const members = await db
      .select({ id: membersTable.id, name: membersTable.name })
      .from(membersTable)
      .innerJoin(projectMembersTable, eq(projectMembersTable.memberId, membersTable.id))
      .where(eq(projectMembersTable.projectId, projectId));
    if (members.length === 0) return res.json({ balances: [], settlements: [] });

    const expenseRows = await db
      .select()
      .from(expensesTable)
      .where(eq(expensesTable.projectId, projectId));

    const expenseIds = expenseRows.map((e) => e.id);
    let allSplits: { expenseId: number; memberId: number }[] = [];
    if (expenseIds.length > 0) {
      allSplits = await db
        .select({ expenseId: expenseSplitsTable.expenseId, memberId: expenseSplitsTable.memberId })
        .from(expenseSplitsTable)
        .where(sql`${expenseSplitsTable.expenseId} = ANY(ARRAY[${sql.join(expenseIds.map((id) => sql`${id}`), sql`, `)}]::int[])`);
    }

    const splitsMap: Record<number, number[]> = {};
    for (const s of allSplits) {
      if (!splitsMap[s.expenseId]) splitsMap[s.expenseId] = [];
      splitsMap[s.expenseId].push(s.memberId);
    }

    const balances: Record<number, number> = {};
    for (const m of members) balances[m.id] = 0;

    for (const expense of expenseRows) {
      const amt = parseFloat(expense.amount as unknown as string);
      const splitMembers = splitsMap[expense.id] ?? [];
      if (splitMembers.length === 0) continue;
      const share = amt / splitMembers.length;

      balances[expense.paidById] = (balances[expense.paidById] ?? 0) + amt;
      for (const memberId of splitMembers) {
        balances[memberId] = (balances[memberId] ?? 0) - share;
      }
    }

    const memberMap = Object.fromEntries(members.map((m) => [m.id, m.name]));
    const totalPaidByMember: Record<number, number> = {};
    const totalOwedByMember: Record<number, number> = {};

    for (const expense of expenseRows) {
      const amt = parseFloat(expense.amount as unknown as string);
      const splitMembers = splitsMap[expense.id] ?? [];
      const share = splitMembers.length > 0 ? amt / splitMembers.length : 0;
      totalPaidByMember[expense.paidById] = (totalPaidByMember[expense.paidById] ?? 0) + amt;
      for (const memberId of splitMembers) {
        totalOwedByMember[memberId] = (totalOwedByMember[memberId] ?? 0) + share;
      }
    }

    const memberBalances = members.map((m) => ({
      memberId: m.id,
      memberName: m.name,
      totalPaid: Math.round((totalPaidByMember[m.id] ?? 0) * 100) / 100,
      totalOwed: Math.round((totalOwedByMember[m.id] ?? 0) * 100) / 100,
      balance: Math.round((balances[m.id] ?? 0) * 100) / 100,
    }));

    const debtors = members
      .filter((m) => (balances[m.id] ?? 0) < -0.01)
      .map((m) => ({ id: m.id, name: m.name, amount: Math.abs(balances[m.id] ?? 0) }));
    const creditors = members
      .filter((m) => (balances[m.id] ?? 0) > 0.01)
      .map((m) => ({ id: m.id, name: m.name, amount: balances[m.id] ?? 0 }));

    const settlements: { from: string; to: string; amount: number }[] = [];
    let i = 0, j = 0;
    while (i < debtors.length && j < creditors.length) {
      const pay = Math.min(debtors[i].amount, creditors[j].amount);
      if (pay > 0.01) {
        settlements.push({
          from: debtors[i].name,
          to: creditors[j].name,
          amount: Math.round(pay * 100) / 100,
        });
      }
      debtors[i].amount -= pay;
      creditors[j].amount -= pay;
      if (debtors[i].amount < 0.01) i++;
      if (creditors[j].amount < 0.01) j++;
    }

    res.json({ balances: memberBalances, settlements });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
