import express from 'express';
import correlacaoController from '../controller/correlacaoController.js';

const router = express.Router();

router.get('/', correlacaoController.dashboard);

export default router;
