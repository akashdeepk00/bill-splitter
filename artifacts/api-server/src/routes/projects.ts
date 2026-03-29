import { Router, type IRouter } from "express";
import { db, projectsTable, membersTable, expensesTable, expenseSplitsTable } from "@workspace/db";
import { eq, sql, and } from "drizzle-orm";

const router: IRouter = Router();

router.get("/projects", async (req, res) => {
  try {
    const projects = await db
      .select({
        id: projectsTable.id,
        name: projectsTable.name,
        description: projectsTable.description,
        status: projectsTable.status,
        createdAt: projectsTable.createdAt,
        memberCount: sql<number>`cast(count(distinct ${membersTable.id}) as int)`,
        totalExpenses: sql<number>`coalesce(cast(sum(distinct ${expensesTable.amount}) as float), 0)`,
      })
      .from(projectsTable)
      .leftJoin(membersTable, eq(membersTable.projectId, projectsTable.id))
      .leftJoin(expensesTable, eq(expensesTable.projectId, projectsTable.id))
      .groupBy(projectsTable.id)
      .orderBy(projectsTable.createdAt);

    res.json(projects);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/projects", async (req, res) => {
  try {
    const { name, description } = req.body;
    if (!name || typeof name !== "string") {
      return res.status(400).json({ error: "name is required" });
    }
    const [project] = await db
      .insert(projectsTable)
      .values({ name: name.trim(), description: description ?? null })
      .returning();
    res.status(201).json(project);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/projects/:projectId", async (req, res) => {
  try {
    const projectId = parseInt(req.params.projectId);
    if (isNaN(projectId)) return res.status(400).json({ error: "Invalid project ID" });

    const [project] = await db.select().from(projectsTable).where(eq(projectsTable.id, projectId));
    if (!project) return res.status(404).json({ error: "Project not found" });

    const members = await db.select().from(membersTable).where(eq(membersTable.projectId, projectId));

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

    res.json({ ...project, members, expenses });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/projects/:projectId/close", async (req, res) => {
  try {
    const projectId = parseInt(req.params.projectId);
    if (isNaN(projectId)) return res.status(400).json({ error: "Invalid project ID" });
    const [project] = await db
      .update(projectsTable)
      .set({ status: "closed" })
      .where(eq(projectsTable.id, projectId))
      .returning();
    if (!project) return res.status(404).json({ error: "Project not found" });
    res.json(project);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/projects/:projectId", async (req, res) => {
  try {
    const projectId = parseInt(req.params.projectId);
    if (isNaN(projectId)) return res.status(400).json({ error: "Invalid project ID" });
    await db.delete(projectsTable).where(eq(projectsTable.id, projectId));
    res.status(204).send();
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
