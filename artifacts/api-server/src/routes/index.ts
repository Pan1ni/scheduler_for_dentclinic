import { Router, type IRouter } from "express";
import healthRouter from "./health";
import patientsRouter from "./patients";
import doctorsRouter from "./doctors";
import schedulesRouter from "./schedules";
import appointmentsRouter from "./appointments";
import recordsRouter from "./records";

const router: IRouter = Router();

router.use(healthRouter);
router.use(patientsRouter);
router.use(doctorsRouter);
router.use(schedulesRouter);
router.use(appointmentsRouter);
router.use(recordsRouter);

export default router;
