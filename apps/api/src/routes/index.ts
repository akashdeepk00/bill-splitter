import { Router, type IRouter } from "express";
import healthRouter from "./health";
import projectsRouter from "./projects";
import membersRouter from "./members";
import expensesRouter from "./expenses";

const router: IRouter = Router();

router.use(healthRouter);
router.use(projectsRouter);
router.use(membersRouter);
router.use(expensesRouter);

export default router;
