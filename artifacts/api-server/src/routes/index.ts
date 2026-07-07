import { Router, type IRouter } from "express";
import healthRouter from "./health";
import musicRouter from "./music";
import authRouter from "./auth";
import adminRouter from "./admin";
import requestsRouter from "./requests";
import songsRouter from "./songs";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/music", musicRouter);
router.use("/auth", authRouter);
router.use("/admin", adminRouter);
router.use("/requests", requestsRouter);
router.use("/songs", songsRouter);

export default router;
