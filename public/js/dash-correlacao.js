const empresaCorrelacao = sessionStorage.getItem('idEmpresa');
const periodoCorrelacao = document.getElementById('filtro-periodo');
const mainframeCorrelacao = document.getElementById('filtro-mainframe');
const avisoCorrelacao = document.getElementById('aviso-correlacao');

const CLASSES_FAIXA = { alta: 'correlacao-alta', moderada: 'correlacao-media', fraca: 'correlacao-fraca' };
const CORES = { CPU: '#2563EB', RAM: '#059669', Disco: '#D97706' };

let evolucaoCorrelacao = null;
let dispersaoCorrelacao = null;
let consultaCorrelacao = 0;

const formatar = (valor) => {
  if (valor === null || valor === undefined) return '—';
  return Number(valor).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

const formatarHorario = (valor) => {
  if (!valor) return '—';
  return new Date(valor).toLocaleString('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const descreverFaixa = (valor) => {
  if (valor === null || valor === undefined) return 'Dados insuficientes';
  const magnitude = Math.abs(Number(valor));
  const direcao = Number(valor) < 0 ? 'negativa' : 'positiva';
  if (magnitude >= 0.7) return `Alta correlação ${direcao}`;
  if (magnitude >= 0.4) return `Correlação moderada ${direcao}`;
  return `Correlação fraca ${direcao}`;
};

function avisar(mensagem) {
  if (avisoCorrelacao) avisoCorrelacao.textContent = mensagem;
}

function preencherMainframes(mainframes) {
  if (!mainframeCorrelacao) return;

  const selecionado = mainframeCorrelacao.value || 'todos';
  mainframeCorrelacao.replaceChildren(new Option('Todos os equipamentos', 'todos'));

  for (const mainframe of mainframes) {
    mainframeCorrelacao.add(new Option(mainframe.hostname, mainframe.idMainframe));
  }

  const existe = mainframes.some((mainframe) => String(mainframe.idMainframe) === selecionado);
  mainframeCorrelacao.value = existe ? selecionado : 'todos';
}

function renderizarKpis(dados) {
  document.querySelectorAll('.correlacao-kpi[data-kpi]').forEach((card) => {
    const correlacao = dados.correlacoes ? dados.correlacoes[card.dataset.kpi] : null;
    if (!correlacao) return;

    const valor = card.querySelector('h2');
    if (valor) valor.textContent = formatar(correlacao.agora);

    const selo = card.querySelector('span');
    if (selo) {
      selo.className = CLASSES_FAIXA[correlacao.faixa] || CLASSES_FAIXA.fraca;

      const seta = document.createElement('i');
      seta.className = `fa-solid fa-arrow-${Number(correlacao.agora) < 0 ? 'down' : 'up'}`;
      selo.replaceChildren(seta, document.createTextNode(` ${descreverFaixa(correlacao.agora)}`));
    }

    const habitual = card.querySelector('.kpi-habitual');
    if (habitual) habitual.textContent = `Habitual: ${formatar(correlacao.habitual)}`;

    const barra = card.querySelector('.kpi-barra span');
    if (barra) barra.style.width = `${Math.min(100, Math.abs(correlacao.agora || 0) * 100)}%`;

    const marca = card.querySelector('.kpi-barra i');
    if (marca) marca.style.left = `${Math.min(100, Math.abs(correlacao.habitual || 0) * 100)}%`;
  });
}

function descreverAcao(correlacao) {
  if (correlacao.agora === null || correlacao.agora === undefined) {
    return 'Sem dados suficientes no período para avaliar esta relação.';
  }

  const direcao = correlacao.agora < 0 ? 'em direções opostas' : 'juntos';
  let comparacao = '';

  if (correlacao.habitual !== null && correlacao.habitual !== undefined) {
    const diferenca = correlacao.agora - correlacao.habitual;

    if (Math.abs(diferenca) < 0.1) comparacao = ' Está próximo do habitual.';
    else comparacao = diferenca > 0 ? ' Está acima do habitual.' : ' Está abaixo do habitual.';
  }

  if (correlacao.faixa === 'alta') {
    return `Relação forte: os recursos variam ${direcao}.${comparacao}`;
  }

  if (correlacao.faixa === 'moderada') {
    return `Relação moderada: os recursos variam ${direcao}.${comparacao}`;
  }

  return `Relação fraca: um recurso explica pouco o comportamento do outro.${comparacao}`;
}

function renderizarTabelas(dados) {
  document.querySelectorAll('[data-celula]').forEach((celula) => {
    const correlacao = dados.correlacoes ? dados.correlacoes[celula.dataset.celula] : null;
    if (!correlacao) return;

    celula.textContent = formatar(correlacao.agora);
    celula.className =
      correlacao.faixa === 'alta' ? 'forte' : correlacao.faixa === 'moderada' ? 'moderada' : 'fraca';
  });

  document.querySelectorAll('[data-agora]').forEach((elemento) => {
    const correlacao = dados.correlacoes ? dados.correlacoes[elemento.dataset.agora] : null;
    if (correlacao) elemento.textContent = formatar(correlacao.agora);
  });

  document.querySelectorAll('[data-habitual]').forEach((elemento) => {
    const correlacao = dados.correlacoes ? dados.correlacoes[elemento.dataset.habitual] : null;
    if (correlacao) elemento.textContent = formatar(correlacao.habitual);
  });

  document.querySelectorAll('[data-acao]').forEach((elemento) => {
    const correlacao = dados.correlacoes ? dados.correlacoes[elemento.dataset.acao] : null;
    elemento.textContent = correlacao ? descreverAcao(correlacao) : '—';
  });

  document.querySelectorAll('[data-atual]').forEach((elemento) => {
    const valores = dados.serie ? dados.serie[elemento.dataset.atual] : null;
    const valor = Array.isArray(valores) ? valores.at(-1) : null;
    elemento.textContent = valor === null || valor === undefined ? '—' : `${formatar(valor)}%`;
  });
}

function renderizarEvolucao(dados) {
  if (!evolucaoCorrelacao || !dados.serie) return;

  evolucaoCorrelacao.data.labels = dados.serie.momentos.map(formatarHorario);
  evolucaoCorrelacao.data.datasets = [
    { label: 'CPU', data: dados.serie.cpu, borderColor: CORES.CPU, backgroundColor: CORES.CPU },
    { label: 'RAM', data: dados.serie.ram, borderColor: CORES.RAM, backgroundColor: CORES.RAM },
    { label: 'Disco', data: dados.serie.disco, borderColor: CORES.Disco, backgroundColor: CORES.Disco },
  ].map((dataset) => ({
    ...dataset,
    borderWidth: 2,
    pointRadius: 0,
    tension: 0.25,
    spanGaps: true,
  }));
  evolucaoCorrelacao.update();
}

function renderizarDispersao(dados) {
  if (!dispersaoCorrelacao || !dados.dispersao) return;

  const datasets = [
    {
      label: 'Comportamento habitual',
      data: dados.dispersao.normais.map((ponto) => ({ x: ponto.x, y: ponto.y })),
      backgroundColor: '#2563EB',
      pointRadius: 2,
    },
    {
      label: 'Fora do padrão',
      data: dados.dispersao.foraPadrao.map((ponto) => ({ x: ponto.x, y: ponto.y })),
      backgroundColor: '#DC2626',
      pointRadius: 3,
    },
  ];

  if (dados.dispersao.reta) {
    const { a, b } = dados.dispersao.reta;
    datasets.push({
      label: 'Tendência habitual',
      type: 'line',
      data: [
        { x: 0, y: b },
        { x: 100, y: a * 100 + b },
      ],
      borderColor: '#1A1F71',
      borderDash: [6, 4],
      borderWidth: 2,
      pointRadius: 0,
      showLine: true,
      fill: false,
    });
  }

  dispersaoCorrelacao.data.datasets = datasets;
  dispersaoCorrelacao.update();
}

function renderizarAviso(dados) {
  const correlacoes = Object.values(dados.correlacoes || {}).filter(
    (correlacao) => correlacao.agora !== null && correlacao.agora !== undefined
  );

  if (correlacoes.length === 0) {
    avisar('Sem dados suficientes para calcular a correlação no período selecionado.');
    return;
  }

  const principal = correlacoes.reduce((maior, atual) =>
    Math.abs(atual.agora) > Math.abs(maior.agora) ? atual : maior
  );

  avisar(`Maior correlação no período: ${principal.nome}, em ${formatar(principal.agora)}.`);
}

function renderizarDashboard(dados) {
  renderizarKpis(dados);
  renderizarTabelas(dados);
  renderizarEvolucao(dados);
  renderizarDispersao(dados);
  renderizarAviso(dados);
}

function limparVisao() {
  if (evolucaoCorrelacao) {
    evolucaoCorrelacao.data.labels = [];
    evolucaoCorrelacao.data.datasets = [];
    evolucaoCorrelacao.update();
  }

  if (dispersaoCorrelacao) {
    dispersaoCorrelacao.data.datasets = [];
    dispersaoCorrelacao.update();
  }

  document.querySelectorAll('.correlacao-kpi[data-kpi] h2').forEach((elemento) => {
    elemento.textContent = '—';
  });
  document.querySelectorAll('.correlacao-kpi[data-kpi]').forEach((card) => {
    const selo = card.querySelector('span');
    if (selo) {
      selo.className = CLASSES_FAIXA.fraca;
      selo.textContent = 'Sem dados';
    }
    const habitual = card.querySelector('.kpi-habitual');
    if (habitual) habitual.textContent = 'Habitual: —';
  });
  document.querySelectorAll('[data-celula], [data-agora], [data-habitual], [data-atual], [data-acao]').forEach((elemento) => {
    elemento.textContent = '—';
    if (elemento.hasAttribute('data-celula')) elemento.className = 'fraca';
  });
}

async function carregarCorrelacao() {
  const consulta = ++consultaCorrelacao;

  if (!empresaCorrelacao) {
    avisar('Empresa não identificada. Faça login novamente para carregar a correlação.');
    return;
  }

  const parametros = new URLSearchParams({
    idEmpresa: empresaCorrelacao,
    periodo: periodoCorrelacao ? periodoCorrelacao.value : '24',
  });

  if (mainframeCorrelacao && mainframeCorrelacao.value !== 'todos') {
    parametros.set('mainframe', mainframeCorrelacao.value);
  }

  try {
    const dados = await api.get(`/correlacao?${parametros.toString()}`);
    if (consulta !== consultaCorrelacao) return;

    preencherMainframes(dados.mainframes || []);

    if (dados.semDados) {
      limparVisao();
      avisar('Não há medições no período selecionado.');
      return;
    }

    renderizarDashboard(dados);
  } catch (erro) {
    if (consulta !== consultaCorrelacao) return;
    console.error(erro);
    limparVisao();
    avisar(erro.message || 'Não foi possível consultar a correlação.');
  }
}

function configurarGraficos() {
  if (typeof Chart === 'undefined') return;

  evolucaoCorrelacao = new Chart(document.getElementById('grafico-evolucao'), {
    type: 'line',
    data: { labels: [], datasets: [] },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      scales: { y: { min: 0, max: 100, ticks: { callback: (valor) => `${valor}%` } } },
      plugins: { legend: { display: false } },
    },
  });

  dispersaoCorrelacao = new Chart(document.getElementById('grafico-dispersao'), {
    type: 'scatter',
    data: { datasets: [] },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: { min: 0, max: 100, title: { display: true, text: 'CPU (%)' } },
        y: { min: 0, max: 100, title: { display: true, text: 'RAM (%)' } },
      },
      plugins: { legend: { display: false } },
    },
  });
}

function iniciarCorrelacao() {
  configurarGraficos();
  limparVisao();
  if (periodoCorrelacao) periodoCorrelacao.addEventListener('change', carregarCorrelacao);
  if (mainframeCorrelacao) mainframeCorrelacao.addEventListener('change', carregarCorrelacao);
  carregarCorrelacao();
}

iniciarCorrelacao();
