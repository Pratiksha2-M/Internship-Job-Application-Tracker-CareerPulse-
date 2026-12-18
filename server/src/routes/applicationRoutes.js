import { Router } from 'express';
import {
  createApplication,
  deleteApplication,
  getApplicationStats,
  listApplications,
  updateApplication,
} from '../controllers/applicationController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);

router.get('/', listApplications);
router.get('/stats', getApplicationStats);
router.post('/', createApplication);
router.put('/:id', updateApplication);
router.patch('/:id', updateApplication);
router.delete('/:id', deleteApplication);

export default router;
