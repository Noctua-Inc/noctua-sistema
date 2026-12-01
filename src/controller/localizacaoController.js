import LocalizacaoModel from '../model/localizacaoModel.js';

function validar(body) {
    const { nome, estado, cidade, cep } = body;

    if (!nome || !estado || !cidade || !cep) {
        return 'Os campos nome, pais, estado, cidade e cep são obrigatórios.';
    }
    if (String(cep).length !== 8) {
        return 'O CEP deve ter 8 caracteres.';
    }
    return null;
}

export class LocalizacaoController {
    async listar(req, res) {
        try {
            const localizacoes = await LocalizacaoModel.listar();
            res.json(localizacoes);
        } catch (err) {
            console.error(err);
            res.status(500).json({ erro: 'Erro ao buscar localizações.' });
        }
    }

    async buscarPorId(req, res) {
        try {
            const localizacao = await LocalizacaoModel.buscarPorId(req.params.id);
            if (!localizacao) return res.status(404).json({ erro: 'Localização não encontrada.' });
            res.json(localizacao);
        } catch (err) {
            console.error(err);
            res.status(500).json({ erro: 'Erro ao buscar localização.' });
        }
    }

    async criar(req, res) {
        const erro = validar(req.body);
        if (erro) return res.status(400).json({ erro });

        try {
            const id_localizacao = await LocalizacaoModel.criar(req.body);
            res.status(201).json({ id_localizacao, ...req.body });
        } catch (err) {
            console.error(err);
            res.status(500).json({ erro: 'Erro ao criar localização.' });
        }
    }

    async atualizar(req, res) {
        const erro = validar(req.body);
        if (erro) return res.status(400).json({ erro });

        try {
            const afetados = await LocalizacaoModel.atualizar(req.params.id, req.body);
            if (afetados === 0) return res.status(404).json({ erro: 'Localização não encontrada.' });
            res.json({ id_localizacao: Number(req.params.id), ...req.body });
        } catch (err) {
            console.error(err);
            res.status(500).json({ erro: 'Erro ao atualizar localização.' });
        }
    }

    async remover(req, res) {
        try {
            const afetados = await LocalizacaoModel.remover(req.params.id);
            if (afetados === 0) return res.status(404).json({ erro: 'Localização não encontrada.' });
            res.status(204).send();
        } catch (err) {
            if (err.code === 'ER_ROW_IS_REFERENCED_2' || err.code === 'ER_ROW_IS_REFERENCED') {
                return res.status(409).json({ erro: 'Não é possível excluir: existem mainframes usando esta localização.' });
            }
            console.error(err);
            res.status(500).json({ erro: 'Erro ao excluir localização.' });
        }
    }
}

export default LocalizacaoController;
