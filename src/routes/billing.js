import express from 'express';
import BillingController from '../controller/billingController.js';

const router = express.Router();
const billingController = new BillingController();

router.get('/empresa/:idEmpresa', (req, res) => billingController.calcular(req, res));

export default router;
