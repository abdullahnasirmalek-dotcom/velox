import { Router } from 'express'
import verifyJWT from '../middleware/verifyJWT'
import { getTextProgress, updateTextProgress, getAllProgress, deleteProgress } from '../controllers/progressController'

const router = Router()

router.use(verifyJWT)

router.get('/:id', getTextProgress)
router.put('/:id', updateTextProgress)
router.get('/', getAllProgress)
router.delete('/:id', deleteProgress)

export default router