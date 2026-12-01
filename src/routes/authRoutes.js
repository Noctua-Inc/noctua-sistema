import express from 'express';
import AuthController from '../controller/authController.js';

const router = express.Router();
const authController = new AuthController();

router.post('/', (req, res) => authController.autenticar(req, res));

export default router;
