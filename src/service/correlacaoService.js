const PERIODOS = {
  24: { horas: 24, agrupamento: 'hora', baselineHoras: 24 * 7 },
  7: { horas: 24 * 7, agrupamento: 'hora', baselineHoras: 24 * 30 },
  30: { horas: 24 * 30, agrupamento: 'dia', baselineHoras: 24 * 90 },
};

const PARES = [
  { chave: 'cpu-ram', a: 'cpu', b: 'ram', nome: 'CPU x RAM' },
  { chave: 'cpu-disco', a: 'cpu', b: 'disco', nome: 'CPU x Disco' },
  { chave: 'ram-disco', a: 'ram', b: 'disco', nome: 'RAM x Disco' },
];

const MIN_PONTOS = 8;
const SIGMAS = 2;

const media = (valores) => valores.reduce((soma, valor) => soma + valor, 0) / valores.length;
const arredondar = (numero, casas = 2) => (numero === null ? null : Number(numero.toFixed(casas)));

function paresValidos(a, b) {
  const pares = [];
  const tamanho = Math.min(a.length, b.length);

  for (let i = 0; i < tamanho; i++) {
    if (Number.isFinite(a[i]) && Number.isFinite(b[i])) pares.push([a[i], b[i]]);
  }

  return pares;
}

function pearson(a, b) {
  const pares = paresValidos(a, b);
  if (pares.length < 3) return null;

  const ma = media(pares.map(([x]) => x));
  const mb = media(pares.map(([, y]) => y));
  let num = 0;
  let da = 0;
  let db = 0;

  for (const [x, y] of pares) {
    num += (x - ma) * (y - mb);
    da += (x - ma) ** 2;
    db += (y - mb) ** 2;
  }

  const den = Math.sqrt(da * db);
  return den === 0 ? null : num / den;
}

function regressao(pontos) {
  pontos = pontos.filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y));
  if (pontos.length < 3) return null;

  const mx = media(pontos.map((p) => p.x));
  const my = media(pontos.map((p) => p.y));
  let num = 0;
  let den = 0;

  pontos.forEach((p) => {
    num += (p.x - mx) * (p.y - my);
    den += (p.x - mx) ** 2;
  });

  if (den === 0) return null;

  const a = num / den;
  const b = my - a * mx;
  const soma = pontos.reduce((total, p) => total + (p.y - (a * p.x + b)) ** 2, 0);

  return { a, b, desvio: Math.sqrt(soma / Math.max(pontos.length - 2, 1)) };
}

function faixa(r) {
  if (r === null) return null;
  const valor = Math.abs(r);
  return valor >= 0.7 ? 'alta' : valor >= 0.4 ? 'moderada' : 'fraca';
}

function calcularCorrelacoes(atual, baseline) {
  const temHistorico = baseline.length >= MIN_PONTOS;
  const resultado = {};

  PARES.forEach((par) => {
    const agora = pearson(atual.map((linha) => linha[par.a]), atual.map((linha) => linha[par.b]));
    const habitual = temHistorico
      ? pearson(baseline.map((linha) => linha[par.a]), baseline.map((linha) => linha[par.b]))
      : null;

    resultado[par.chave] = {
      nome: par.nome,
      agora: arredondar(agora),
      habitual: arredondar(habitual),
      faixa: faixa(agora),
    };
  });

  return resultado;
}

function montarDispersao(atual, baseline) {
  const reta =
    baseline.length >= MIN_PONTOS ? regressao(baseline.map((linha) => ({ x: linha.cpu, y: linha.ram }))) : null;

  const normais = [];
  const foraPadrao = [];

  atual.forEach((linha) => {
    if (!Number.isFinite(linha.cpu) || !Number.isFinite(linha.ram)) return;

    const ponto = { x: linha.cpu, y: linha.ram, momento: linha.momento };
    const fora = reta && Math.abs(linha.ram - (reta.a * linha.cpu + reta.b)) > SIGMAS * Math.max(reta.desvio, 1);

    (fora ? foraPadrao : normais).push(ponto);
  });

  return {
    normais,
    foraPadrao,
    reta: reta ? { a: arredondar(reta.a, 4), b: arredondar(reta.b, 2) } : null,
  };
}

function obterPeriodo(valor) {
  return PERIODOS[Number(valor)] || null;
}

function montarDashboard({ periodo, mainframes, atual, baseline }) {
  const base = { periodo, mainframes };

  if (atual.length === 0) {
    return { semDados: true, ...base };
  }

  return {
    semDados: false,
    ...base,
    historicoHabitual: baseline.length >= MIN_PONTOS,
    serie: {
      momentos: atual.map((linha) => linha.momento),
      cpu: atual.map((linha) => linha.cpu),
      ram: atual.map((linha) => linha.ram),
      disco: atual.map((linha) => linha.disco),
    },
    correlacoes: calcularCorrelacoes(atual, baseline),
    dispersao: montarDispersao(atual, baseline),
  };
}

export default { obterPeriodo, montarDashboard };
