import { Router, type IRouter } from "express";
import communityProjectsRouter from "./community-projects";
import projectImagesRouter from "./project-images";
import healthRouter from "./health";

const router: IRouter = Router();

router.use(healthRouter);
router.use(communityProjectsRouter);
router.use(projectImagesRouter);

export default router;
