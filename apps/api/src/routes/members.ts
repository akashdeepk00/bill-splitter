import { Router, type IRouter } from "express";
import { db, membersTable, projectMembersTable } from "@workspace/db";
import { eq, count, and } from "drizzle-orm";

const router: IRouter = Router();

router.get("/members", async (req, res) => {
  try {
    const members = await db.select().from(membersTable).orderBy(membersTable.name);
    res.json(members);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/projects/:projectId/members", async (req, res) => {
  try {
    const projectId = parseInt(req.params.projectId);
    if (isNaN(projectId)) return res.status(400).json({ error: "Invalid project ID" });
    const members = await db
      .select({ id: membersTable.id, name: membersTable.name, createdAt: membersTable.createdAt })
      .from(membersTable)
      .innerJoin(projectMembersTable, eq(projectMembersTable.memberId, membersTable.id))
      .where(eq(projectMembersTable.projectId, projectId));
    res.json(members);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/projects/:projectId/members", async (req, res) => {
  try {
    const projectId = parseInt(req.params.projectId);
    if (isNaN(projectId)) return res.status(400).json({ error: "Invalid project ID" });

    const { name } = req.body;
    if (!name || typeof name !== "string") {
      return res.status(400).json({ error: "name is required" });
    }

    const [{ memberCount }] = await db
      .select({ memberCount: count() })
      .from(projectMembersTable)
      .where(eq(projectMembersTable.projectId, projectId));

    if (memberCount >= 5) {
      return res.status(400).json({ error: "Maximum 5 members per project" });
    }

    const trimmed = name.trim();
    let member = (await db.select().from(membersTable).where(eq(membersTable.name, trimmed)))[0];
    if (!member) {
      [member] = await db.insert(membersTable).values({ name: trimmed }).returning();
    }

    const existing = await db
      .select()
      .from(projectMembersTable)
      .where(and(eq(projectMembersTable.projectId, projectId), eq(projectMembersTable.memberId, member.id)));
    if (existing.length > 0) {
      return res.status(400).json({ error: "Member already in this project" });
    }

    await db.insert(projectMembersTable).values({ projectId, memberId: member.id });
    res.status(201).json(member);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/projects/:projectId/members/:memberId", async (req, res) => {
  try {
    const projectId = parseInt(req.params.projectId);
    const memberId = parseInt(req.params.memberId);
    if (isNaN(memberId) || isNaN(projectId)) return res.status(400).json({ error: "Invalid ID" });
    await db
      .delete(projectMembersTable)
      .where(and(eq(projectMembersTable.projectId, projectId), eq(projectMembersTable.memberId, memberId)));
    res.status(204).send();
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
