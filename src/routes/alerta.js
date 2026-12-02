import express from 'express';
import AlertaController from '../controller/alertaController.js';

const router = express.Router();
const alertaController = new AlertaController();

router.post('/verificar', (req, res) => alertaController.verificar(req, res));

export default router;
