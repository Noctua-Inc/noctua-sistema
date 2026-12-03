import express from 'express';
import MainframeController from '../controller/mainframeController.js';

const router = express.Router();
const mainframeController = new MainframeController();

router.get('/empresa/:idEmpresa/hostnames', (req, res) => mainframeController.listarHostnames(req, res));
router.get('/empresa/:id', (req, res) => mainframeController.listar(req, res));
router.get('/idEmpresa/:idEmpresa/idMainFrame/:idMainFrame', (req, res) => mainframeController.listaPorIdMainframeId(req, res));
router.get('/:id', (req, res) => mainframeController.buscarPorId(req, res));
router.post('/', (req, res) => mainframeController.criar(req, res));
router.put('/:id', (req, res) => mainframeController.atualizar(req, res));
router.delete('/:id', (req, res) => mainframeController.remover(req, res));

export default router;
