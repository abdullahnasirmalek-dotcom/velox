import { Router } from 'express'
import verifyJWT from '../middleware/verifyJWT'
import { uploadText, fetchUserData, fetchSingleText, updateText, deleteText } from '../controllers/textController'

const router = Router()

router.use(verifyJWT);

router.post('/', uploadText);
router.get('/', fetchUserData);
router.get('/:id', fetchSingleText);
router.patch('/:id', updateText);
router.delete('/:id', deleteText);

export default router