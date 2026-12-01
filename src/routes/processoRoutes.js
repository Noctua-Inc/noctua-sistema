import express from 'express';
import ProcessoController from '../controller/processoController.js';

const router = express.Router();
const processoController = new ProcessoController();

router.get('/ultimos/:idEmpresa/:idMainframe/:metrica', (req, res) => processoController.buscarUltimosProcessos(req, res));

export default router;
