import express from 'express';
import UserController from '../controller/userController.js';
import VerificacaoController from '../controller/verificacaoController.js';

const router = express.Router();
const userController = new UserController();
const verificacaoController = new VerificacaoController();

router.post('/cadastro', (req, res) => userController.cadastrar(req, res));
router.post('/login', (req, res) => userController.login(req, res));
router.get('/verificarEmail', (req, res) => verificacaoController.verificarEmail(req, res));

router.get('/buscarUsuario/:id', (req, res) => userController.buscarPorId(req, res));
router.get('/listar', (req, res) => userController.listar(req, res));
router.get('/cargos', (req, res) => userController.listarCargos(req, res));

router.put('/atualizarConta', (req, res) => userController.atualizarConta(req, res));
router.put('/atualizarPerfil', (req, res) => userController.atualizarPerfil(req, res));
router.delete('/excluirConta/:id', (req, res) => userController.excluirConta(req, res));

export default router;
