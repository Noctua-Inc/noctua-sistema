import express from 'express';
import LocalizacaoController from '../controller/localizacaoController.js';

const router = express.Router();
const localizacaoController = new LocalizacaoController();

router.get('/', (req, res) => localizacaoController.listar(req, res));
router.get('/:id', (req, res) => localizacaoController.buscarPorId(req, res));
router.post('/', (req, res) => localizacaoController.criar(req, res));
router.put('/:id', (req, res) => localizacaoController.atualizar(req, res));
router.delete('/:id', (req, res) => localizacaoController.remover(req, res));

export default router;
