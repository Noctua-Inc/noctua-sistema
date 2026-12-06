import express from 'express';
import { fechar, verificar } from '../controller/alertaController.js';

const router = express.Router();

router.post('/verificar', verificar);
router.post('/fechar', fechar);

export default router;
