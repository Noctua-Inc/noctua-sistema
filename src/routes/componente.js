import express from 'express';
import ComponenteController from '../controller/componenteController.js';

const router = express.Router();
const componenteController = new ComponenteController();

router.get('/', (req, res) => componenteController.listar(req, res));
router.get('/empresa/:idEmpresa', (req, res) => componenteController.listarPorEmpresa(req, res));
router.get('/:id', (req, res) => componenteController.buscarPorId(req, res));
router.post('/', (req, res) => componenteController.criar(req, res));
router.put('/:id', (req, res) => componenteController.atualizar(req, res));
router.delete('/:id', (req, res) => componenteController.remover(req, res));

export default router;
