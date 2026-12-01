import express from 'express';
import CargoController from '../controller/cargoController.js';

const router = express.Router();
const cargoController = new CargoController();

router.get('/:id', (req, res) => cargoController.listar(req, res));
router.get('/:idCargo/:idEmpresa', (req, res) => cargoController.buscarPermissoes(req, res));
router.put('/:id', (req, res) => cargoController.atualizar(req, res));
router.delete('/:id', (req, res) => cargoController.deletar(req, res));
router.post('/:id', (req, res) => cargoController.criar(req, res));

export default router;
