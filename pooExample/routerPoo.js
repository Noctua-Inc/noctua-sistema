import { Router } from 'express';
import { JogoController } from '../controllers/JogoController.js';

const router = Router();
const jogoController = new JogoController();

// Boa prática: Usar arrow functions ou .bind() para não perder a referência do 'this' dentro da classe Controller
router.post('/jogos', (req, res) => jogoController.criar(req, res));
router.get('/jogos', (req, res) => jogoController.listar(req, res));

export default router;