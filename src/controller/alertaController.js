import AlertaModel from '../model/alertaModel.js';
import goldService from '../service/goldService.js';
import slackService from '../service/slackService.js';

const TRES_MINUTOS = 3 * 60 * 1000;

// Guarda o último registro que já gerou alerta para não enviar o mesmo alerta a cada minuto.
// Cada item tem o formato: { chave: "empresa|hostname", registro: "horário do registro" }
const alertasEnviados = [];

function buscarAlertaEnviado(chave) {
    for (let i = 0; i < alertasEnviados.length; i++) {
        if (alertasEnviados[i].chave === chave) return alertasEnviados[i];
    }
    return null;
}

function guardarAlertaEnviado(chave, registro) {
    const alerta = buscarAlertaEnviado(chave);

    if (alerta === null) {
        alertasEnviados.push({ chave: chave, registro: registro });
    } else {
        alerta.registro = registro;
    }
}

export class AlertaController {
    async verificar(req, res) {
        res.set('Cache-Control', 'no-store');

        if (!process.env.NOME_BUCKET) {
            return res.status(503).json({ erro: 'Configure NOME_BUCKET no servidor para verificar os registros.' });
        }

        const idEmpresa = req.body.idEmpresa;
        const hostname = req.body.hostname;

        if (!idEmpresa || !hostname) {
            return res.status(400).json({ erro: 'Informe a empresa e o hostname da mainframe.' });
        }

        try {
            const empresa = await AlertaModel.buscarEmpresa(idEmpresa);

            if (!empresa) {
                return res.status(404).json({ erro: 'Empresa não encontrada.' });
            }

            const prefixo = goldService.prefixoEmpresa(empresa.razao_social);
            const registro = await goldService.lerComponentes(prefixo, hostname);

            if (!registro || !registro.atualizado_em) {
                return res.json({ alerta: false, mensagem: 'Ainda não existe registro para esta mainframe.' });
            }

            const ultimaColeta = new Date(registro.atualizado_em).getTime();
            const diferenca = Date.now() - ultimaColeta;

            if (Number.isNaN(ultimaColeta) || diferenca < TRES_MINUTOS) {
                return res.json({ alerta: false, mensagem: 'O último registro está dentro de três minutos.' });
            }

            const chave = idEmpresa + "|" + hostname;
            const alertaEnviado = buscarAlertaEnviado(chave);

            if (alertaEnviado !== null && alertaEnviado.registro === registro.atualizado_em) {
                return res.json({ alerta: false, mensagem: 'O alerta deste registro já foi enviado.' });
            }

            await slackService.enviarAlertaSemRegistros(hostname, registro.atualizado_em);
            guardarAlertaEnviado(chave, registro.atualizado_em);

            return res.json({ alerta: true, mensagem: 'Alerta enviado para o Slack.' });
        } catch (erro) {
            if (goldService.arquivoAusente(erro)) {
                return res.json({ alerta: false, mensagem: 'Ainda não existe registro para esta mainframe.' });
            }
            console.error('Erro ao verificar alerta de monitoramento:', erro.name, erro.code);
            return res.status(502).json({ erro: 'Não foi possível verificar os registros da mainframe.' });
        }
    }
}

export default AlertaController;
