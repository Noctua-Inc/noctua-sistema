import express from 'express';
import ParametroController from '../controller/parametroController.js';

const router = express.Router();
const parametroController = new ParametroController();

router.get('/', (req, res) => parametroController.listar(req, res));
router.get('/:id_mainframe/:id_componente', (req, res) => parametroController.buscarPorId(req, res));
router.post('/', (req, res) => parametroController.criar(req, res));
router.put('/:id_mainframe/:id_componente', (req, res) => parametroController.atualizar(req, res));
router.delete('/mainframe/:id_mainframe', (req, res) => parametroController.removerPorMainframe(req, res));
router.delete('/:id_mainframe/:id_componente', (req, res) => parametroController.remover(req, res));

export default router;
