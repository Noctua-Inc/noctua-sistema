import BillingModel from '../model/billingModel.js';
import billingService from '../service/billingService.js';
import goldService from '../service/goldService.js';

export class BillingController {
    async calcular(req, res) {
        res.set('Cache-Control', 'no-store');

        if (!process.env.NOME_BUCKET) {
            return res.status(503).json({erro: 'Configure NOME_BUCKET no servidor para consultar o billing.'});
        }

        try {
            const empresa = await BillingModel.buscarEmpresa(req.params.idEmpresa);
            if (!empresa) {
                return res.status(404).json({erro: 'Empresa não encontrada.'});
            }

            const prefixo = goldService.prefixoEmpresa(empresa.razao_social);
            const empresasAtivas = await BillingModel.contarEmpresasAtivas();
            return res.json(await billingService.calcular(prefixo, empresasAtivas));
        } catch (erro) {
            console.error('Erro ao calcular o billing da empresa:', erro.name, erro.code);
            return res.status(502).json({erro: 'Não foi possível calcular o custo da empresa.'});
        }
    }
}

export default BillingController;
