import { Router, type IRouter } from "express";
import communityProjectsRouter from "./community-projects";
import healthRouter from "./health";

const router: IRouter = Router();

router.use(healthRouter);
router.use(communityProjectsRouter);

export default router;
