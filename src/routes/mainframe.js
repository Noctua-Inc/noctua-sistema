import express from 'express';
import mainframeController from '../controller/mainframeController.js';

const router = express.Router();

router.get('/empresa/:idEmpresa/hostnames', mainframeController.listarHostnames);
router.get('/empresa/:id', mainframeController.listar);
router.get('/idEmpresa/:idEmpresa/idMainFrame/:idMainFrame', mainframeController.listaPorIdMainframeId);
router.get('/:id', mainframeController.buscarPorId);
router.post('/', mainframeController.criar);
router.put('/:id', mainframeController.atualizar);
router.delete('/:id', mainframeController.remover);

export default router;