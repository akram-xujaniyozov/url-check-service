import { Router } from 'express';
import * as jobsController from '../controllers/jobs.controller';

const router = Router();

router.post('/', jobsController.createJob);
router.get('/', jobsController.listJobs);
router.get('/:id', jobsController.getJob);
router.delete('/:id', jobsController.cancelJob);

export default router;
