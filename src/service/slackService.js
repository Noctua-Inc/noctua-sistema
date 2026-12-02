async function enviarAlertaSemRegistros(hostname, ultimoRegistro) {
    const webhookUrl = process.env.SLACK_WEBHOOK_URL;

    if (!webhookUrl) {
        throw new Error('Configure SLACK_WEBHOOK_URL no servidor para enviar alertas.');
    }

    const ultimaColeta = new Date(ultimoRegistro).toLocaleString('pt-BR', {
        timeZone: 'America/Sao_Paulo'
    });

    const mensagem = '⚠️ *Alerta de monitoramento*\n'
        + 'A mainframe *' + hostname + '* está há mais de 3 minutos sem enviar novos registros.\n'
        + 'Último registro recebido: *' + ultimaColeta + '*';

    const respostaSlack = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            text: mensagem
        })
    });

    if (!respostaSlack.ok) {
        throw new Error('Falha ao enviar alerta para o Slack.');
    }
}

export default {
    enviarAlertaSemRegistros
};
