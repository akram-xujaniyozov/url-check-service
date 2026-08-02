import { Router } from "express";
import * as jobsController from "../controllers/jobs.controller";

const router = Router();

router.route("/").post(jobsController.createJob).get(jobsController.getAllJobs);

router
  .route("/:id")
  .get(jobsController.getJob)
  .delete(jobsController.cancelJob);

export default router;
