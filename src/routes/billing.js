import express from 'express';
import billingController from '../controller/billingController.js';

const router = express.Router();

router.get('/empresa/:idEmpresa', (req, res) => billingController.calcular(req, res));

export default router;
