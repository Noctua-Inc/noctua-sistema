import pool from '../database/config.js';
import goldService from '../service/goldService.js';

const METRICAS = ['cpu', 'ram', 'disco'];
const CACHE_TTL = 30000;
const cacheHistoricos = new Map();

const numero = (valor) => {
  if (valor === null || valor === undefined || valor === '') return null;
  const convertido = Number(valor);
  return Number.isFinite(convertido) ? convertido : null;
};

const tempo = (valor) => {
  if (!valor) return NaN;
  return Date.parse(String(valor).replace(' ', 'T'));
};

const media = (valores) => {
  return valores.length ? valores.reduce((soma, valor) => soma + valor, 0) / valores.length : null;
};

const chaveBalde = (timestamp, agrupamento) => {
  const data = new Date(timestamp);

  if (agrupamento === 'dia') {
    data.setHours(0, 0, 0, 0);
  } else {
    data.setMinutes(0, 0, 0);
  }

  return data.getTime();
};

async function buscarMainframes(idEmpresa) {
  const [linhas] = await pool.execute(
    `SELECT id_mainframe AS idMainframe, hostname
       FROM mainframe
      WHERE fk_empresa = ?
      ORDER BY hostname`,
    [idEmpresa]
  );

  return linhas;
}

function normalizarHistorico(dados) {
  if (!dados || !Array.isArray(dados.colunas) || !Array.isArray(dados.amostras)) return [];

  const indice = new Map(dados.colunas.map((coluna, posicao) => [coluna, posicao]));
  const colunaHorario = indice.get('horario');
  if (colunaHorario === undefined) return [];

  return dados.amostras
    .map((linha) => {
      const horario = linha[colunaHorario];
      const timestamp = tempo(horario);
      if (!Number.isFinite(timestamp)) return null;

      return {
        horario,
        tempo: timestamp,
        cpu: numero(linha[indice.get('cpu')]),
        ram: numero(linha[indice.get('ram')]),
        disco: numero(linha[indice.get('disco')]),
      };
    })
    .filter(Boolean)
    .sort((a, b) => a.tempo - b.tempo);
}

function lerHistorico(prefixo, hostname) {
  const chave = `${prefixo}|${hostname}`;
  const agora = Date.now();
  const emCache = cacheHistoricos.get(chave);
  if (emCache && emCache.expira > agora) return emCache.promessa;

  const promessa = (async () => {
    try {
      const dados = await goldService.lerJson(prefixo, `${hostname}/monitoramento/historico.json`);
      return normalizarHistorico(dados);
    } catch (erro) {
      if (goldService.arquivoAusente(erro)) return [];
      throw erro;
    }
  })();

  cacheHistoricos.set(chave, { expira: agora + CACHE_TTL, promessa });
  promessa.catch(() => {
    const atual = cacheHistoricos.get(chave);
    if (atual && atual.promessa === promessa) cacheHistoricos.delete(chave);
  });

  return promessa;
}

async function buscarSerie({ prefixo, hostnames, deHoras, ateHoras, agrupamento }) {
  if (hostnames.length === 0) return [];

  const agora = Date.now();
  const inicio = agora - deHoras * 3600000;
  const fim = agora - ateHoras * 3600000;
  const historicos = await Promise.all(hostnames.map((hostname) => lerHistorico(prefixo, hostname)));
  const baldes = new Map();

  for (const amostras of historicos) {
    for (const amostra of amostras) {
      if (amostra.tempo < inicio || amostra.tempo >= fim) continue;

      const chave = chaveBalde(amostra.tempo, agrupamento);
      let balde = baldes.get(chave);
      if (!balde) {
        balde = { cpu: [], ram: [], disco: [] };
        baldes.set(chave, balde);
      }

      for (const metrica of METRICAS) {
        const valor = amostra[metrica];
        if (valor !== null) balde[metrica].push(valor);
      }
    }
  }

  return [...baldes.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([chave, balde]) => ({
      momento: new Date(chave).toISOString(),
      cpu: media(balde.cpu),
      ram: media(balde.ram),
      disco: media(balde.disco),
    }));
}

export default { buscarMainframes, buscarSerie };
