import { Router } from 'express'
import { getOverview, updatePreferences } from '../controllers/dashboardController'
import verifyJWT from '../middleware/verifyJWT'

const router = Router()

router.get('/', verifyJWT, getOverview);
router.patch('/preferences', verifyJWT, updatePreferences);

export default router