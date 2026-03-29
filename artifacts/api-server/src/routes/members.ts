import { Router, type IRouter } from "express";
import { db, membersTable, projectsTable } from "@workspace/db";
import { eq, count } from "drizzle-orm";

const router: IRouter = Router();

router.get("/projects/:projectId/members", async (req, res) => {
  try {
    const projectId = parseInt(req.params.projectId);
    if (isNaN(projectId)) return res.status(400).json({ error: "Invalid project ID" });
    const members = await db.select().from(membersTable).where(eq(membersTable.projectId, projectId));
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
      .from(membersTable)
      .where(eq(membersTable.projectId, projectId));

    if (memberCount >= 5) {
      return res.status(400).json({ error: "Maximum 5 members per project" });
    }

    const [member] = await db
      .insert(membersTable)
      .values({ projectId, name: name.trim() })
      .returning();
    res.status(201).json(member);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/projects/:projectId/members/:memberId", async (req, res) => {
  try {
    const memberId = parseInt(req.params.memberId);
    if (isNaN(memberId)) return res.status(400).json({ error: "Invalid member ID" });
    await db.delete(membersTable).where(eq(membersTable.id, memberId));
    res.status(204).send();
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
