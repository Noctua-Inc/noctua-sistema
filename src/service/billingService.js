import 'dotenv/config';
import {S3Client, paginateListObjectsV2} from '@aws-sdk/client-s3';
import {CostExplorerClient, GetCostAndUsageCommand} from '@aws-sdk/client-cost-explorer';

// Preços públicos da região us-east-1 usados no cálculo do AGENTS.md.
const PRECO_GB_S3 = 0.023;
const PRECO_MILHAO_LAMBDA = 0.20;

const s3 = new S3Client({region: process.env.AWS_REGION || 'us-east-1'});

async function medirBucket(prefixo) {
    let bytes = 0;
    let arquivosBronze = 0;
    const raiz = prefixo + '/';
    const paginas = paginateListObjectsV2({client: s3}, {
        Bucket: process.env.NOME_BUCKET,
        Prefix: raiz
    });

    for await (const pagina of paginas) {
        for (const objeto of pagina.Contents ?? []) {
            bytes += objeto.Size ?? 0;
            if (objeto.Key.startsWith(raiz + '01-bronze/')) arquivosBronze++;
        }
    }

    // Cada arquivo da Bronze aciona a Lambda que grava na Silver, e o arquivo da Silver
    // aciona a Lambda que grava na Gold: duas invocações por arquivo recebido.
    return {bytes, invocacoes: arquivosBronze * 2};
}

// A API do Cost Explorer cobra por requisição: uma consulta por hora já acompanha o mês.
let custoEc2Cache = {valor: 0, expiraEm: 0};

async function custoEc2Mensal() {
    if (Date.now() < custoEc2Cache.expiraEm) return custoEc2Cache.valor;

    // A API de Custos da AWS é global e atende pela região us-east-1.
    const cliente = new CostExplorerClient({region: 'us-east-1'});
    const hoje = new Date();
    const inicio = new Date(Date.UTC(hoje.getUTCFullYear(), hoje.getUTCMonth(), 1)).toISOString().slice(0, 10);
    const fim = new Date(Date.UTC(hoje.getUTCFullYear(), hoje.getUTCMonth() + 1, 1)).toISOString().slice(0, 10);

    const resposta = await cliente.send(new GetCostAndUsageCommand({
        TimePeriod: {Start: inicio, End: fim},
        Granularity: 'MONTHLY',
        Metrics: ['UnblendedCost'],
        // A EC2 pode aparecer como instância ou como "EC2 - Other" (EBS, tráfego etc.).
        Filter: {Dimensions: {Key: 'SERVICE', Values: ['Amazon Elastic Compute Cloud - Compute', 'EC2 - Other']}}
    }));

    const valor = Number(resposta.ResultsByTime?.[0]?.Total?.UnblendedCost?.Amount ?? 0);
    custoEc2Cache = {valor, expiraEm: Date.now() + 60 * 60 * 1000};
    return valor;
}

async function calcular(prefixo, empresasAtivas) {
    const {bytes, invocacoes} = await medirBucket(prefixo);
    const armazenamentoGb = bytes / (1024 ** 3);
    const custoS3 = armazenamentoGb * PRECO_GB_S3;
    const custoLambda = (invocacoes / 1000000) * PRECO_MILHAO_LAMBDA;

    let custoEc2Total = 0;
    let aviso = null;
    try {
        custoEc2Total = await custoEc2Mensal();
    } catch (erro) {
        console.error('Erro ao consultar o Cost Explorer:', erro.name, erro.code);
        aviso = 'Não foi possível consultar o custo da EC2 no Cost Explorer.';
    }
    const custoEc2 = empresasAtivas > 0 ? custoEc2Total / empresasAtivas : 0;

    return {
        prefixo,
        armazenamento_gb: Number(armazenamentoGb.toFixed(3)),
        custo_s3: Number(custoS3.toFixed(2)),
        invocacoes_lambda: invocacoes,
        custo_lambda: Number(custoLambda.toFixed(2)),
        custo_ec2: Number(custoEc2.toFixed(2)),
        custo_total: Number((custoS3 + custoLambda + custoEc2).toFixed(2)),
        aviso
    };
}

export default {calcular};
