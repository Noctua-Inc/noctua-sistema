import VerificacaoModel from '../model/verificacaoModel.js';
import UserModel from '../model/userModel.js';

export class VerificacaoController {
    async verificarEmail(req, res) {
        try {
            const { token } = req.query;

            if (!token) {
                return res.status(400).json({
                    mensagem: 'Token não informado'
                });
            }

            const verificacao = await VerificacaoModel.buscarPorToken(token);

            if (!verificacao) {
                return res.status(400).json({
                    mensagem: 'Token inválido'
                });
            }

            if (new Date() > new Date(verificacao.dt_expiracao)) {
                await VerificacaoModel.excluirToken(token);

                return res.status(400).json({
                    mensagem: 'Token expirado'
                });
            }

            await VerificacaoModel.excluirToken(token);

            await UserModel.verificarEmail(verificacao.fk_usuario);

            return res.status(200).json({
                mensagem: 'Email verificado com sucesso'
            });

        } catch (erro) {
            console.error(erro);

            return res.status(500).json({
                mensagem: 'Erro ao verificar email'
            });
        }
    }
}

export default VerificacaoController;
