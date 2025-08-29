import express from 'express';
import userRoutes from './routes/userRoutes.js';
import contactRoutes from './routes/contactRoutes.js';

const router = express.Router();

router.use('/', userRoutes);          // agenda, login, cadastro
router.use('/contacts', contactRoutes); // CRUD de contatos

export default router;