import express from 'express';
import GoldController from '../controller/goldController.js';
import { listarIdsFinalizados } from '../model/alertaModel.js';
import goldService from '../service/goldService.js';

const router = express.Router();
const goldController = new GoldController();

router.get('/empresa/:idEmpresa/previsoes/resumo.json', (req, res) =>
    goldController.carregar(req, res, empresa => goldService.lerJson(empresa, 'previsoes/resumo.json')));

router.get('/empresa/:idEmpresa/alertas/resumo.json', (req, res) =>
    goldController.carregar(req, res, empresa => goldService.lerJson(empresa, 'alertas/resumo.json')));

router.get('/empresa/:idEmpresa/alertas.json', (req, res) =>
    goldController.carregar(req, res, async empresa => {
        const dados = await goldService.lerAlertas(empresa);
        if (!Array.isArray(dados?.alertas)) return dados;

        const idsFinalizados = new Set(await listarIdsFinalizados(req.params.idEmpresa));
        return { ...dados, alertas: dados.alertas.filter(alerta => !idsFinalizados.has(alerta.id_alerta)) };
    }));

router.get('/empresa/:idEmpresa/:prefixoMainframe/previsoes.json', (req, res) =>
    goldController.carregar(req, res, empresa => goldService.lerJson(empresa, `${req.params.prefixoMainframe}/previsoes.json`)));

router.get('/empresa/:idEmpresa/:prefixoMainframe/monitoramento/componentes', (req, res) => {
    const { prefixoMainframe } = req.params;
    return goldController.carregar(req, res, empresa => goldService.lerComponentes(empresa, prefixoMainframe));
});

router.get('/empresa/:idEmpresa/:prefixoMainframe/monitoramentoComponentes/arquivo/:arquivo', (req, res) => {
    const { prefixoMainframe, arquivo } = req.params;
    return goldController.carregar(req, res, empresa => goldService.lerArquivoMonitoramento(empresa, prefixoMainframe, arquivo));
});

router.get('/empresa/:idEmpresa/:prefixoMainframe/monitoramentoComponentes/:arquivo', (req, res) => {
    const { prefixoMainframe, arquivo } = req.params;
    return goldController.carregar(req, res, empresa => goldService.lerMonitoramento(empresa, prefixoMainframe, arquivo));
});

router.get('/empresa/:idEmpresa/:prefixoMainframe/:prefixoDashboard/:arquivo', (req, res) => {
    const { prefixoMainframe, prefixoDashboard, arquivo } = req.params;
    return goldController.carregar(req, res, empresa => goldService.lerJson(empresa, `${prefixoMainframe}/${prefixoDashboard}/${arquivo}`));
});

export default router;
