const ID_EMPRESA = sessionStorage.getItem("idEmpresa");
const ID_MAINFRAME = window.location.href.split("id_mainframe=")[1];

// Todas as abas leem os snapshots datados de componentes do Gold.
// Cada item guardado tem o formato: { chave: "hostname|data hora", registro: {...} }
const registrosEmCache = [];

let nomeMainframe = document.querySelector("#nomeMainframe");
let opcoesBotoesMonitoramento = document.querySelectorAll(".opcao-monitoramento");
let sessaoKpis = document.querySelector("#sessaoKpis");
let opcoesBotoesTempo = document.querySelectorAll(".opcao-tempo");
let statusMainframe = document.querySelector("#statusMainframe");
let tituloTabela = document.querySelector("#tituloTabela");
let corpoTabela = document.querySelector("#corpoTabela");
let legendaMomentos = document.querySelector("#legendaMomentos");

let intervaloTempo = [];
let periodoSelecionado = 0;
let amostrasEmCache = null;
let hostnameEmCache = null;
let cacheAmostrasEm = 0;
let grafico;
let sessaoAtual = 0;
let statusRisco = 0;
let linhasTabela = [];
let cabecalhoTabela = "";

// Dados dashboard Geral
let dadosCpu = [];
let dadosRam = [];
let dadosDisco = [];
let dadosSwap = [];
let dadosKpi = [];

async function buscarMainframe() {
  try {
    let resposta = await api.get(
      `/mainframe/idEmpresa/${ID_EMPRESA}/idMainFrame/${ID_MAINFRAME}`
    );
    let mainframe = resposta[0];

    nomeMainframe.textContent = mainframe.hostname;

    return mainframe;
  } catch (erro) {
    console.error(erro);
  }
}

async function buscarParametrosMainframe() {
  try {
    return await api.get(`/mainframe/${ID_MAINFRAME}`);
  } catch (erro) {
    console.error(erro);
    return null;
  }
}

async function verificarAlerta(hostname) {
  if (!ID_EMPRESA || !hostname) return;

  try {
    await api.post("/alerta/verificar", {
      idEmpresa: ID_EMPRESA,
      hostname: hostname,
    });
  } catch (erro) {
    console.error("Não foi possível verificar o alerta de monitoramento.", erro);
  }
}

function obterParametroPorTipo(parametros, tipo) {
  if (!parametros || !Array.isArray(parametros)) return null;

  for (let i = 0; i < parametros.length; i++) {
    if (parametros[i].tipo === tipo) return parametros[i];
  }

  return null;
}

function criarKPI(titulo, dado, observacao, classe) {
  if (classe === undefined) classe = "";

  let kpi = `
    <div class="kpi">
        <p class="texto-kpi ${classe}">${titulo}</p>
        <h3 class="dado-kpi ${classe}">${dado}</h3>
        <p class="subtitulo-kpi ${classe}">${observacao}</p>
    </div>
    `;

  return kpi;
}

function obterMedia(valores) {
  let soma = 0;
  let quantidade = 0;

  for (let i = 0; i < valores.length; i++) {
    if (!Number.isFinite(valores[i])) continue;
    soma += valores[i];
    quantidade++;
  }

  return quantidade === 0 ? 0 : Number((soma / quantidade).toFixed(2));
}

// A rede fica em TB e não pode ser arredondada antes da conversão para MiB.
function obterMediaRede(valores) {
  let soma = 0;
  let quantidade = 0;

  for (let i = 0; i < valores.length; i++) {
    if (!Number.isFinite(valores[i])) continue;
    soma += valores[i];
    quantidade++;
  }

  return quantidade === 0 ? 0 : soma / quantidade;
}

function obterMomentoMaisUtilizado(dados, camposPercentuais) {
  if (camposPercentuais === undefined) {
    camposPercentuais = [
      "porcentagem_cpu", "porcentagem_ram", "porcentagem_disco", "media_swap_porcentagem"
    ];
  }

  let momento = "--";
  let maiorValor = -Infinity;

  for (let i = 0; i < dados.length; i++) {
    let maiorDoMomento = -Infinity;
    for (let j = 0; j < camposPercentuais.length; j++) {
      const valor = dados[i][camposPercentuais[j]];
      if (Number.isFinite(valor) && valor > maiorDoMomento) maiorDoMomento = valor;
    }

    if (maiorDoMomento > maiorValor) {
      maiorValor = maiorDoMomento;
      momento = dados[i].hora_de_captura;
    }
  }

  return momento;
}

function obterMomentoMaiorRecebimento(dados) {
  let momento = "--";
  let maiorValor = -Infinity;

  for (let i = 0; i < dados.length; i++) {
    const enviados = dados[i].dados_enviados_medio;
    const recebidos = dados[i].dados_recebidos_medio;
    if (!Number.isFinite(enviados) || !Number.isFinite(recebidos) || enviados <= 0) continue;

    const razao = recebidos / enviados;
    if (razao > maiorValor) {
      maiorValor = razao;
      momento = dados[i].hora_de_captura;
    }
  }

  return momento;
}

function formatarNumeroCurto(valor) {
  return Number(valor).toLocaleString("pt-BR", { maximumFractionDigits: 2 });
}

function obterClasseParametro(valor, minimo, maximo) {
  if (!Number.isFinite(valor)) return "";

  let temMin = minimo !== null && minimo !== undefined;
  let temMax = maximo !== null && maximo !== undefined;
  if (!temMin && !temMax) return "";

  if (temMax) {
    let max = Number(maximo);
    if (valor >= max) return "excedeu";
    if (valor >= max * 0.9) return "atencao";
  }
  if (temMin) {
    let min = Number(minimo);
    if (valor <= min) return "excedeu";
    if (valor <= min * 1.1) return "atencao";
  }
  return "previsto";
}

function obterObservacaoParametro(valor, minimo, maximo, sufixo) {
  if (sufixo === undefined) sufixo = "";
  if (!Number.isFinite(valor)) return "—";

  const temMin = minimo !== null && minimo !== undefined && Number.isFinite(Number(minimo));
  const temMax = maximo !== null && maximo !== undefined && Number.isFinite(Number(maximo));
  if (!temMin && !temMax) return "—";

  if (temMax) {
    const diferenca = Number(maximo) - valor;
    if (Math.abs(diferenca) < 0.01) return "No máximo";
    if (diferenca < 0) return `Acima do máximo em ${formatarNumeroCurto(-diferenca)}${sufixo}`;
    return `Faltam ${formatarNumeroCurto(diferenca)}${sufixo} para o máximo`;
  }

  const diferenca = valor - Number(minimo);
  if (Math.abs(diferenca) < 0.01) return "No mínimo";
  if (diferenca < 0) return `Abaixo do mínimo em ${formatarNumeroCurto(-diferenca)}${sufixo}`;
  return `${formatarNumeroCurto(diferenca)}${sufixo} acima do mínimo`;
}

function configurarEixoY(sufixo, minimo, maximo) {
  grafico.options.scales.y.min = minimo;
  grafico.options.scales.y.max = maximo;
  grafico.options.scales.y.ticks.callback = function (value) {
    return value + sufixo;
  };
}

function criarLinhaParametro(label, valor, quantidadePontos, cor) {
  let dados = [];
  for (let i = 0; i < quantidadePontos; i++) dados.push(valor);

  return {
    label: label,
    data: dados,
    borderColor: cor,
    backgroundColor: cor,
    borderWidth: 1,
    borderDash: [6, 5],
    pointRadius: 0,
    pointHoverRadius: 0,
    fill: false,
  };
}

function adicionarLinhasParametro(
  datasets,
  parametro,
  campoMin,
  campoMax,
  quantidadePontos,
  nomeParametro
) {
  if (nomeParametro === undefined) nomeParametro = "";
  if (parametro && parametro[campoMin] != null) {
    const rotulo = nomeParametro
      ? `Parâmetro mínimo ${nomeParametro}: ${formatarNumeroCurto(parametro[campoMin])}`
      : `Mín ${parametro[campoMin]}`;
    datasets.push(
      criarLinhaParametro(
        rotulo,
        Number(parametro[campoMin]),
        quantidadePontos,
        "#10B981"
      )
    );
  }
  if (parametro && parametro[campoMax] != null) {
    const rotulo = nomeParametro
      ? `Parâmetro máximo ${nomeParametro}: ${formatarNumeroCurto(parametro[campoMax])}`
      : `Máx ${parametro[campoMax]}`;
    datasets.push(
      criarLinhaParametro(
        rotulo,
        Number(parametro[campoMax]),
        quantidadePontos,
        "#F43F5E"
      )
    );
  }
  return datasets;
}

function obterEstiloStatus(status) {
  if (status === "Em Alerta!") return 'style="color:#E11D48; font-weight:600;"';
  if (status === "Em Atenção!") return 'style="color:#D97706; font-weight:600;"';
  if (status === "Ok") return 'style="color:#059669; font-weight:600;"';
  return "";
}

function obterStatusLinhaGeral(dado, parametros) {
  let risco = 0;
  let parametroCpu = obterParametroPorTipo(parametros, "CPU");
  let parametroDisco = obterParametroPorTipo(parametros, "DISCO");
  let parametroRam = obterParametroPorTipo(parametros, "RAM");
  let parametroRede = obterParametroPorTipo(parametros, "REDE");

  if (parametroCpu && parametroCpu.cpu_pct_max != null && dado.porcentagem_cpu >= Number(parametroCpu.cpu_pct_max)) risco++;
  if (parametroDisco && parametroDisco.disco_pct_max != null && dado.porcentagem_disco >= Number(parametroDisco.disco_pct_max)) risco++;
  if (parametroRam && parametroRam.ram_pct_max != null && dado.porcentagem_ram >= Number(parametroRam.ram_pct_max)) risco++;
  if (parametroRede && parametroRede.tb_max != null && dado.dados_enviados_medio >= Number(parametroRede.tb_max)) risco++;

  if (risco > 2) return "Em Alerta!";
  if (risco > 0) return "Em Atenção!";
  return "Ok";
}

function renderizarTabela() {
  const campoStatus = document.querySelector("#filtro-status-tabela");
  const campoTempo = document.querySelector("#filtro-tempo-tabela");
  const filtroStatus = campoStatus ? campoStatus.value : "";
  const filtroTempo = campoTempo ? campoTempo.value : "";
  const agora = new Date();

  tituloTabela.innerHTML = cabecalhoTabela;

  let temStatus = false;
  for (let i = 0; i < linhasTabela.length; i++) {
    if (linhasTabela[i].status) {
      temStatus = true;
      break;
    }
  }

  let linhasFiltradas = [];
  for (let i = 0; i < linhasTabela.length; i++) {
    const linha = linhasTabela[i];

    if (filtroStatus && temStatus && linha.status !== filtroStatus) continue;

    if (filtroTempo) {
      const minutos = Number(filtroTempo);
      const partes = String(linha.hora_de_captura).split(":");
      const hora = Number(partes[0]);
      const minuto = Number(partes[1]);

      if (Number.isFinite(hora) && Number.isFinite(minuto)) {
        const dataLinha = new Date(agora);
        dataLinha.setHours(hora, minuto, 0, 0);
        if (dataLinha.getTime() > agora.getTime()) dataLinha.setDate(dataLinha.getDate() - 1);
        const diffMin = (agora.getTime() - dataLinha.getTime()) / 60000;
        if (diffMin > minutos) continue;
      }
    }

    linhasFiltradas.push(linha);
  }

  linhasFiltradas.sort(function (a, b) {
    return String(b.hora_de_captura).localeCompare(String(a.hora_de_captura));
  });

  let htmlTabela = "";
  for (let i = 0; i < linhasFiltradas.length; i++) {
    htmlTabela += linhasFiltradas[i].html;
  }
  corpoTabela.innerHTML = htmlTabela;
}

function adicionarAoHistorico(resultado, dado) {
  resultado.dados.push(dado);
  resultado.labels.push(rotuloDoDado(dado));
  resultado.cpu.push(dado.porcentagem_cpu);
  resultado.ram.push(dado.porcentagem_ram);
  resultado.swap.push(dado.media_swap_porcentagem);
  resultado.disco.push(dado.porcentagem_disco);
  resultado.redeTrafego.push(dado.media_trafego_rede);
  resultado.cpuMedia.push(dado.media_cpu_porcentagem);
  resultado.cpuFrequencia.push(dado.media_cpu_frequencia);
  resultado.ramMedia.push(dado.media_ram_porcentagem);
  resultado.ramLivre.push(dado.media_ram_disponivel);
  resultado.discoMedia.push(dado.media_disco_porcentagem);
  resultado.discoLivre.push(dado.media_disco_disponivel);
  resultado.discoEscrita.push(dado.media_qtd_requisicao_escrita);
  resultado.discoLeitura.push(dado.media_qtd_requisicao_leitura);
  resultado.redeTxMedia.push(dado.media_dados_enviados);
  resultado.redeRxMedia.push(dado.media_dados_recebidos);
  resultado.redePerdidos.push(dado.media_dados_perdidos);
  resultado.redeTw.push(dado.media_sockets_tw);
}

function criarHistoricoVazio() {
  return {
    dados: [],
    labels: [],
    cpu: [],
    ram: [],
    swap: [],
    disco: [],
    redeTrafego: [],
    cpuMedia: [],
    cpuFrequencia: [],
    ramMedia: [],
    ramLivre: [],
    discoMedia: [],
    discoLivre: [],
    discoEscrita: [],
    discoLeitura: [],
    redeTxMedia: [],
    redeRxMedia: [],
    redePerdidos: [],
    redeTw: [],
  };
}

function numeroOuNulo(valor) {
  return Number.isFinite(valor) ? valor : null;
}

function tbParaMiB(valorTb) {
  return Number.isFinite(valorTb) ? valorTb * (1000 ** 4) / (1024 ** 2) : null;
}

function formatarRedeEmMiB(valorTb) {
  const mib = tbParaMiB(valorTb);
  return mib === null ? '—' : mib.toLocaleString('pt-BR', { maximumFractionDigits: 2 });
}

function partesMinuto(minuto) {
  const ano = minuto.getFullYear();
  const mes = String(minuto.getMonth() + 1).padStart(2, "0");
  const dia = String(minuto.getDate()).padStart(2, "0");
  const hora = String(minuto.getHours()).padStart(2, "0");
  const min = String(minuto.getMinutes()).padStart(2, "0");
  return { data: `${ano}-${mes}-${dia}`, hora: `${hora}-${min}` };
}

function nomeArquivoComponentes(minuto) {
  const partes = partesMinuto(minuto);
  return "componentes_" + partes.data + "_" + partes.hora + ".json";
}

function chaveRegistro(hostname, minuto) {
  const partes = partesMinuto(minuto);
  return hostname + "|" + partes.data + " " + partes.hora.replace("-", ":");
}

function buscarRegistroNoCache(chave) {
  for (let i = 0; i < registrosEmCache.length; i++) {
    if (registrosEmCache[i].chave === chave) return registrosEmCache[i].registro;
  }
  return null;
}

function guardarRegistroNoCache(chave, registro) {
  registrosEmCache.push({ chave: chave, registro: registro });
}

async function carregarRegistros(hostname) {
  const agora = new Date();
  const minutoInicial = new Date(agora);
  minutoInicial.setMinutes(0, 0, 0);

  const minutos = [];
  let minuto = new Date(minutoInicial);
  while (minuto <= agora) {
    minutos.push(new Date(minuto));
    minuto = new Date(minuto.getTime() + 60000);
  }

  for (let i = 0; i < minutos.length; i++) {
    const chave = chaveRegistro(hostname, minutos[i]);
    if (buscarRegistroNoCache(chave) !== null) continue;

    const arquivo = nomeArquivoComponentes(minutos[i]);
    try {
      const registro = await api.get(
        "/gold/empresa/" + ID_EMPRESA + "/" + encodeURIComponent(hostname) + "/monitoramento/" + arquivo
      );
      guardarRegistroNoCache(chave, registro);
    } catch (erro) {
      // O snapshot do minuto ainda não foi publicado no Gold.
    }
  }

  const registros = [];
  for (let i = 0; i < minutos.length; i++) {
    const registro = buscarRegistroNoCache(chaveRegistro(hostname, minutos[i]));
    if (registro !== null) registros.push(registro);
  }

  return registros;
}

function mibParaTb(valor) {
  return Number.isFinite(valor) ? valor * (1024 ** 2) / (1000 ** 4) : null;
}

function montarHistoricoRegistros(registros) {
  const resultado = criarHistoricoVazio();

  for (let i = 0; i < registros.length; i++) {
    const registro = registros[i];
    const valores = registro.valores || {};
    const tx = mibParaTb(valores.enviados_mib);
    const rx = mibParaTb(valores.recebidos_mib);
    const dado = {
      hora_de_captura: String(registro.atualizado_em || "").slice(11, 16),
      porcentagem_cpu: numeroOuNulo(valores.cpu),
      porcentagem_ram: numeroOuNulo(valores.ram),
      porcentagem_disco: numeroOuNulo(valores.disco),
      media_swap_porcentagem: numeroOuNulo(valores.swap),
      media_trafego_rede: tx === null || rx === null ? null : tx + rx,
      dados_enviados_medio: tx,
      dados_recebidos_medio: rx,
      media_cpu_porcentagem: numeroOuNulo(valores.cpu),
      media_cpu_frequencia: numeroOuNulo(valores.frequencia_ghz),
      media_ram_porcentagem: numeroOuNulo(valores.ram),
      media_ram_disponivel: numeroOuNulo(valores.ram_livre_gib),
      media_disco_porcentagem: numeroOuNulo(valores.disco),
      media_disco_disponivel: numeroOuNulo(valores.disco_livre_gib),
      media_qtd_requisicao_escrita: numeroOuNulo(valores.escritas_acumuladas),
      media_qtd_requisicao_leitura: numeroOuNulo(valores.leituras_acumuladas),
      media_dados_enviados: tx,
      media_dados_recebidos: rx,
      media_dados_perdidos: numeroOuNulo(valores.erros_recebimento),
      media_sockets_tw: numeroOuNulo(valores.sockets_time_wait),
    };
    adicionarAoHistorico(resultado, dado);
  }
  completarHistorico(resultado, rotulosDoPeriodo());
  return resultado;
}

// Os períodos usam o dia do usuário: hora atual, dia atual e semana atual.
const NOMES_DIAS_SEMANA = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];

// Momentos destacados no gráfico apenas em 24h e 7 dias.
const MOMENTOS_DESTACADOS = [
  { periodo: 1, maisUtilizado: "12h", menosUtilizado: "03h" },
  { periodo: 2, maisUtilizado: "Terça", menosUtilizado: "Sexta" },
];
const COR_MOMENTO_MAIS_UTILIZADO = "rgba(245, 158, 11, 0.18)";
const COR_MOMENTO_MENOS_UTILIZADO = "rgba(100, 116, 139, 0.16)";
const LARGURA_LINHA_MOMENTO = 10;

function obterDestaqueMomento() {
  for (let i = 0; i < MOMENTOS_DESTACADOS.length; i++) {
    if (MOMENTOS_DESTACADOS[i].periodo === periodoSelecionado) {
      return MOMENTOS_DESTACADOS[i];
    }
  }

  return null;
}

// Desenha as faixas verticais antes das linhas de dados, para ficarem ao fundo.
const pluginMomentosDestacados = {
  id: "momentosDestacados",
  beforeDatasetsDraw(graficoAtual) {
    const destaque = obterDestaqueMomento();
    if (!destaque) return;

    const ctx = graficoAtual.ctx;
    const chartArea = graficoAtual.chartArea;
    const scales = graficoAtual.scales;
    const linhas = [
      { rotulo: destaque.maisUtilizado, cor: COR_MOMENTO_MAIS_UTILIZADO },
      { rotulo: destaque.menosUtilizado, cor: COR_MOMENTO_MENOS_UTILIZADO },
    ];

    for (let i = 0; i < linhas.length; i++) {
      const linha = linhas[i];
      const indice = graficoAtual.data.labels.indexOf(linha.rotulo);
      if (indice === -1) continue;

      const x = scales.x.getPixelForTick(indice);
      ctx.save();
      ctx.fillStyle = linha.cor;
      ctx.fillRect(
        x - LARGURA_LINHA_MOMENTO / 2,
        chartArea.top,
        LARGURA_LINHA_MOMENTO,
        chartArea.bottom - chartArea.top
      );
      ctx.restore();
    }
  },
};
const CAMPOS_HISTORICO = [
  "porcentagem_cpu", "porcentagem_ram", "porcentagem_disco", "media_swap_porcentagem",
  "media_trafego_rede", "dados_enviados_medio", "dados_recebidos_medio",
  "media_cpu_porcentagem", "media_cpu_frequencia", "media_ram_porcentagem",
  "media_ram_disponivel", "media_disco_porcentagem", "media_disco_disponivel",
  "media_qtd_requisicao_escrita", "media_qtd_requisicao_leitura",
  "media_dados_enviados", "media_dados_recebidos", "media_dados_perdidos", "media_sockets_tw",
];
const CAMPOS_REDE_TB = [
  "media_trafego_rede", "dados_enviados_medio", "dados_recebidos_medio",
  "media_dados_enviados", "media_dados_recebidos",
];

function partesData(data) {
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, "0");
  const dia = String(data.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}

function inicioDoPeriodo() {
  const agora = new Date();
  const diaSemana = agora.getDay();
  const diasAtras = diaSemana === 0 ? 6 : diaSemana - 1;
  const segunda = new Date(agora);
  segunda.setDate(segunda.getDate() - diasAtras);

  if (periodoSelecionado === 1) return partesData(agora);
  return partesData(segunda);
}

function diaDaSemana(horario) {
  const partes = horario.slice(0, 10).split("-");
  const ano = Number(partes[0]);
  const mes = Number(partes[1]);
  const dia = Number(partes[2]);
  return new Date(ano, mes - 1, dia).getDay();
}

function rotulosDoPeriodo() {
  const rotulos = [];
  if (periodoSelecionado === 0) {
    for (let minuto = 5; minuto <= 60; minuto += 5) {
      rotulos.push(String(minuto).padStart(2, "0") + "min");
    }
  } else if (periodoSelecionado === 1) {
    for (let hora = 0; hora < 24; hora++) {
      rotulos.push(String(hora).padStart(2, "0") + "h");
    }
  } else {
    for (let i = 0; i < NOMES_DIAS_SEMANA.length; i++) rotulos.push(NOMES_DIAS_SEMANA[i]);
  }
  return rotulos;
}

function rotuloDoDado(dado) {
  return String(dado.hora_de_captura || "");
}

// Campos numéricos do histórico que são reorganizados ao completar os períodos.
const CAMPOS_HISTORICO_GRAFICO = [
  "cpu", "ram", "swap", "disco", "redeTrafego",
  "cpuMedia", "cpuFrequencia", "ramMedia", "ramLivre",
  "discoMedia", "discoLivre", "discoEscrita", "discoLeitura",
  "redeTxMedia", "redeRxMedia", "redePerdidos", "redeTw",
];

function copiarArray(array) {
  const copia = [];
  for (let i = 0; i < array.length; i++) copia.push(array[i]);
  return copia;
}

function completarHistorico(resultado, rotulos) {
  if (periodoSelecionado === 0) return;

  const originais = {};
  for (let i = 0; i < CAMPOS_HISTORICO_GRAFICO.length; i++) {
    const campo = CAMPOS_HISTORICO_GRAFICO[i];
    originais[campo] = copiarArray(resultado[campo]);
    resultado[campo] = [];
  }
  const rotulosOriginais = copiarArray(resultado.labels);
  resultado.labels = [];

  for (let i = 0; i < rotulos.length; i++) {
    const rotulo = rotulos[i];

    let indice = -1;
    for (let j = 0; j < rotulosOriginais.length; j++) {
      if (rotulosOriginais[j] === rotulo) {
        indice = j;
        break;
      }
    }

    resultado.labels.push(rotulo);

    for (let j = 0; j < CAMPOS_HISTORICO_GRAFICO.length; j++) {
      const campo = CAMPOS_HISTORICO_GRAFICO[j];
      if (indice === -1) {
        resultado[campo].push(null);
      } else {
        resultado[campo].push(originais[campo][indice]);
      }
    }
  }
}

function converterAmostra(amostra) {
  const tx = mibParaTb(amostra.enviados_mib);
  const rx = mibParaTb(amostra.recebidos_mib);
  return {
    hora_de_captura: String(amostra.horario || "").slice(11, 16),
    porcentagem_cpu: numeroOuNulo(amostra.cpu),
    porcentagem_ram: numeroOuNulo(amostra.ram),
    porcentagem_disco: numeroOuNulo(amostra.disco),
    media_swap_porcentagem: numeroOuNulo(amostra.swap),
    media_trafego_rede: tx === null || rx === null ? null : tx + rx,
    dados_enviados_medio: tx,
    dados_recebidos_medio: rx,
    media_cpu_porcentagem: numeroOuNulo(amostra.cpu),
    media_cpu_frequencia: numeroOuNulo(amostra.frequencia_ghz),
    media_ram_porcentagem: numeroOuNulo(amostra.ram),
    media_ram_disponivel: numeroOuNulo(amostra.ram_livre_gib),
    media_disco_porcentagem: numeroOuNulo(amostra.disco),
    media_disco_disponivel: numeroOuNulo(amostra.disco_livre_gib),
    media_qtd_requisicao_escrita: numeroOuNulo(amostra.escritas_acumuladas),
    media_qtd_requisicao_leitura: numeroOuNulo(amostra.leituras_acumuladas),
    media_dados_enviados: tx,
    media_dados_recebidos: rx,
    media_dados_perdidos: numeroOuNulo(amostra.erros_recebimento),
    media_sockets_tw: numeroOuNulo(amostra.sockets_time_wait),
  };
}

function mediarRegistros(registros, hora) {
  const dado = { hora_de_captura: hora };

  for (let i = 0; i < CAMPOS_HISTORICO.length; i++) {
    const campo = CAMPOS_HISTORICO[i];
    let soma = 0;
    let quantidade = 0;

    for (let j = 0; j < registros.length; j++) {
      const valor = registros[j][campo];
      if (!Number.isFinite(valor)) continue;
      soma += valor;
      quantidade++;
    }

    const media = soma / quantidade;
    if (CAMPOS_REDE_TB.includes(campo)) {
      dado[campo] = quantidade === 0 ? null : media;
    } else {
      dado[campo] = quantidade === 0 ? null : Number(media.toFixed(2));
    }
  }

  return dado;
}

async function carregarAmostrasHistorico(hostname) {
  if (
    amostrasEmCache &&
    hostnameEmCache === hostname &&
    Date.now() - cacheAmostrasEm < 300000
  ) {
    return amostrasEmCache;
  }

  const historico = await api.get(
    `/gold/empresa/${ID_EMPRESA}/${encodeURIComponent(hostname)}/monitoramento/historico.json`
  );
  if (!historico || !Array.isArray(historico.colunas) || !Array.isArray(historico.amostras)) return [];

  const amostras = [];
  for (let i = 0; i < historico.amostras.length; i++) {
    const linha = historico.amostras[i];
    const amostra = {};
    for (let j = 0; j < historico.colunas.length; j++) {
      amostra[historico.colunas[j]] = linha[j];
    }
    amostras.push(amostra);
  }

  amostrasEmCache = amostras;
  hostnameEmCache = hostname;
  cacheAmostrasEm = Date.now();
  return amostrasEmCache;
}

function filtrarPorPeriodo(amostras) {
  const inicio = inicioDoPeriodo();
  const filtradas = [];

  for (let i = 0; i < amostras.length; i++) {
    const data = String(amostras[i].horario || "").slice(0, 10);
    if (data >= inicio) filtradas.push(amostras[i]);
  }

  return filtradas;
}

function montarHistoricoAmostras(amostras) {
  const resultado = criarHistoricoVazio();

  if (periodoSelecionado === 0) {
    for (let i = 0; i < amostras.length; i++) {
      adicionarAoHistorico(resultado, converterAmostra(amostras[i]));
    }
    completarHistorico(resultado, rotulosDoPeriodo());
    return resultado;
  }

  const grupos = [];
  for (let i = 0; i < amostras.length; i++) {
    const horario = String(amostras[i].horario || "");
    const chave = periodoSelecionado === 1 ? horario.slice(0, 13) : diaDaSemana(horario);

    let grupo = null;
    for (let j = 0; j < grupos.length; j++) {
      if (grupos[j].chave === chave) {
        grupo = grupos[j];
        break;
      }
    }

    if (grupo === null) {
      grupo = { chave: chave, registros: [] };
      grupos.push(grupo);
    }

    grupo.registros.push(converterAmostra(amostras[i]));
  }

  if (periodoSelecionado === 2) {
    grupos.sort(function (a, b) {
      return a.chave - b.chave;
    });
  }

  for (let i = 0; i < grupos.length; i++) {
    const grupo = grupos[i];
    let hora = NOMES_DIAS_SEMANA[grupo.chave];
    if (periodoSelecionado === 1) {
      hora = String(grupo.chave).slice(11, 13) + "h";
    }
    adicionarAoHistorico(resultado, mediarRegistros(grupo.registros, hora));
  }

  completarHistorico(resultado, rotulosDoPeriodo());
  return resultado;
}

async function carregarHistoricoPorPeriodo(hostname) {
  if (periodoSelecionado === 0) {
    return montarHistoricoRegistros(await carregarRegistros(hostname));
  }

  const amostras = await carregarAmostrasHistorico(hostname);
  return montarHistoricoAmostras(filtrarPorPeriodo(amostras));
}

function atualizarLegendaMomentos() {
  const destaque = obterDestaqueMomento();

  if (!destaque) {
    legendaMomentos.style.display = "none";
    legendaMomentos.innerHTML = "";
    return;
  }

  legendaMomentos.style.display = "flex";
  legendaMomentos.innerHTML = `
    <span class="item-legenda">
      <span class="cor-legenda cor-mais-utilizado"></span>
      Mais utilizado (${destaque.maisUtilizado})
    </span>
    <span class="item-legenda">
      <span class="cor-legenda cor-menos-utilizado"></span>
      Menos utilizado (${destaque.menosUtilizado})
    </span>
  `;
}

function trocarTempo(indice) {
  for (let i = 0; i < opcoesBotoesTempo.length; i++) {
    if (
      opcoesBotoesTempo[i].className == "opcao-tempo opcao-tempo-selecionada"
    ) {
      opcoesBotoesTempo[i].classList.remove("opcao-tempo-selecionada");
      break;
    }
  }

  opcoesBotoesTempo[indice].classList.add("opcao-tempo-selecionada");
  periodoSelecionado = indice;
  intervaloTempo = rotulosDoPeriodo();
  atualizarLegendaMomentos();

  if (grafico) {
    grafico.data.labels = intervaloTempo;
    grafico.update();
    trocarMonitoramento(sessaoAtual);
  }
}

async function trocarMonitoramento(indice) {
  let titulosKpi = [];
  let todasKpis = "";
  let statusRiscoCalculo = 0;

  sessaoAtual = indice;
  const filtroComponenteTabela = document.querySelector("#filtro-componente-tabela");
  if (filtroComponenteTabela) filtroComponenteTabela.value = String(indice);

  for (let i = 0; i < opcoesBotoesMonitoramento.length; i++) {
    if (
      opcoesBotoesMonitoramento[i].className ==
      "opcao-monitoramento opcao-monitoramento-selecionada"
    ) {
      opcoesBotoesMonitoramento[i].classList.remove(
        "opcao-monitoramento-selecionada"
      );
      break;
    }
  }

  opcoesBotoesMonitoramento[indice].classList.add(
    "opcao-monitoramento-selecionada"
  );

  const mainframe = await buscarMainframe();
  if (!mainframe) return;

  const hostname = mainframe.hostname;
  verificarAlerta(hostname);
  const periodo = periodoSelecionado;
  let historico;
  let mainframeDetalhado;

  try {
    historico = await carregarHistoricoPorPeriodo(hostname);
    if (periodo !== periodoSelecionado) return;
    mainframeDetalhado = await buscarParametrosMainframe();
  } catch (erro) {
    if (sessaoAtual === indice) sessaoKpis.textContent = erro.message;
    return;
  }

  if (sessaoAtual !== indice) return;
  if (historico.dados.length === 0) {
    sessaoKpis.textContent = "Sem amostras de monitoramento disponíveis.";
    return;
  }

  let parametros = [];
  if (mainframeDetalhado && mainframeDetalhado.parametros) {
    parametros = mainframeDetalhado.parametros;
  }

  switch (indice) {
    case 0: {
      titulosKpi = [
        "Status de Risco",
        "Momento mais utilizado",
        "Uso Médio CPU",
        "Uso Médio RAM",
        "Uso Médio Disco",
        "Tráfego de Rede (Tx/Rx)",
      ];
      const dadosCapturadosGeral = historico.dados[historico.dados.length - 1];

      let parametroCpu = obterParametroPorTipo(parametros, "CPU");
      let parametroDisco = obterParametroPorTipo(parametros, "DISCO");
      let parametroRam = obterParametroPorTipo(parametros, "RAM");
      let parametroRede = obterParametroPorTipo(parametros, "REDE");

      if (parametroCpu && parametroCpu.cpu_pct_max != null && dadosCapturadosGeral.porcentagem_cpu >= Number(parametroCpu.cpu_pct_max)) {
        statusRiscoCalculo++;
      }
      if (parametroDisco && parametroDisco.disco_pct_max != null && dadosCapturadosGeral.porcentagem_disco >= Number(parametroDisco.disco_pct_max)) {
        statusRiscoCalculo++;
      }
      if (parametroRam && parametroRam.ram_pct_max != null && dadosCapturadosGeral.porcentagem_ram >= Number(parametroRam.ram_pct_max)) {
        statusRiscoCalculo++;
      }
      if (parametroRede && parametroRede.tb_max != null && dadosCapturadosGeral.dados_enviados_medio >= Number(parametroRede.tb_max)) {
        statusRiscoCalculo++;
      }

      statusRisco = statusRiscoCalculo;

      if (statusRisco > 2) {
        statusMainframe.innerHTML = "Em Alerta!";
        statusMainframe.style.backgroundColor = "#FFE4E6";
        statusMainframe.style.border = "2px solid #FECDD3";
        statusMainframe.style.color = "#E11D48";
      } else if (statusRisco > 0) {
        statusMainframe.innerHTML = "Em Atenção!";
        statusMainframe.style.backgroundColor = "#FEF3C7";
        statusMainframe.style.border = "2px solid #FDE68A";
        statusMainframe.style.color = "#D97706";
      } else {
        statusMainframe.innerHTML = "Ok";
        statusMainframe.style.backgroundColor = "#D1FAE5";
        statusMainframe.style.border = "2px solid #A7F3D0";
        statusMainframe.style.color = "#059669";
      }

      let mediaCpu = obterMedia(historico.cpu);
      let mediaRam = obterMedia(historico.ram);
      let mediaDisco = obterMedia(historico.disco);
      let mediaRede = obterMediaRede(historico.redeTrafego);

      let classesKpi = [
        "",
        "",
        obterClasseParametro(mediaCpu, parametroCpu && parametroCpu.cpu_pct_min, parametroCpu && parametroCpu.cpu_pct_max),
        obterClasseParametro(mediaRam, parametroRam && parametroRam.ram_pct_min, parametroRam && parametroRam.ram_pct_max),
        obterClasseParametro(mediaDisco, parametroDisco && parametroDisco.disco_pct_min, parametroDisco && parametroDisco.disco_pct_max),
        obterClasseParametro(mediaRede, parametroRede && parametroRede.tb_min, parametroRede && parametroRede.tb_max),
      ];

      dadosKpi = [
        statusRisco,
        obterMomentoMaisUtilizado(historico.dados),
        mediaCpu + "%",
        mediaRam + "%",
        mediaDisco + "%",
        formatarRedeEmMiB(mediaRede) + " TB",
      ];

      let observacoesKpi = [
        "—",
        "—",
        obterObservacaoParametro(mediaCpu, parametroCpu && parametroCpu.cpu_pct_min, parametroCpu && parametroCpu.cpu_pct_max, "%"),
        obterObservacaoParametro(mediaRam, parametroRam && parametroRam.ram_pct_min, parametroRam && parametroRam.ram_pct_max, "%"),
        obterObservacaoParametro(mediaDisco, parametroDisco && parametroDisco.disco_pct_min, parametroDisco && parametroDisco.disco_pct_max, "%"),
        obterObservacaoParametro(mediaRede, parametroRede && parametroRede.tb_min, parametroRede && parametroRede.tb_max, " TB"),
      ];

      dadosCpu = historico.cpu;
      dadosRam = historico.ram;
      dadosDisco = historico.disco;
      dadosSwap = historico.swap;

      for (let i = 0; i < titulosKpi.length; i++) {
        const observacao = observacoesKpi[i] ? observacoesKpi[i] : "—";
        todasKpis += criarKPI(titulosKpi[i], dadosKpi[i], observacao, classesKpi[i]);
      }

      sessaoKpis.innerHTML = todasKpis;

      cabecalhoTabela = `
                <th>Data Hora</th>
                <th>CPU</th>
                <th>RAM</th>
                <th>Disco</th>
                <th>SWAP</th>
                <th>Dados Enviados</th>
                <th>Dados Recebidos</th>
                <th>Status</th>
            `;

      linhasTabela = [];
      for (let i = 0; i < historico.dados.length; i++) {
        const dado = historico.dados[i];
        const statusLinha = obterStatusLinhaGeral(dado, parametros);
        linhasTabela.push({
          hora_de_captura: dado.hora_de_captura,
          status: statusLinha,
          html: `
                <tr>
                    <td>${dado.hora_de_captura}</td>
                    <td>${dado.porcentagem_cpu}%</td>
                    <td>${dado.porcentagem_ram}%</td>
                    <td>${dado.porcentagem_disco}%</td>
                    <td>${dado.media_swap_porcentagem}%</td>
                    <td>${formatarRedeEmMiB(dado.dados_enviados_medio)} TB</td>
                    <td>${formatarRedeEmMiB(dado.dados_recebidos_medio)} TB</td>
                    <td ${obterEstiloStatus(statusLinha)}>${statusLinha}</td>
                </tr>
            `,
        });
      }

      renderizarTabela();

      if (grafico) {
        grafico.data.labels =
          historico.labels.length > 0 ? historico.labels : intervaloTempo;
        grafico.data.datasets = [
          {
            label: "CPU",
            data: dadosCpu,
            borderColor: "#2196F3",
            backgroundColor: "#2196F3",
            borderWidth: 2,
            tension: 0.4,
            fill: false,
          },
          {
            label: "RAM",
            data: dadosRam,
            borderColor: "#4CAF50",
            backgroundColor: "#4CAF50",
            borderWidth: 2,
            tension: 0.4,
            fill: false,
          },
          {
            label: "SWAP",
            data: dadosSwap,
            borderColor: "#9C27B0",
            backgroundColor: "#9C27B0",
            borderWidth: 2,
            tension: 0.4,
            fill: false,
          },
          {
            label: "Disco",
            data: dadosDisco,
            borderColor: "#FF9800",
            backgroundColor: "#FF9800",
            borderWidth: 2,
            tension: 0.4,
            fill: false,
          },
        ];
        configurarEixoY("%", 0, 100);
        grafico.update();
      }
      break;
    }

    case 1: {
      titulosKpi = [
        "Momento mais utilizado",
        "Dados Enviados (Tx)",
        "Dados Recebidos (Rx)",
        "Erros Pacotes Entrada (errin)",
        "Sockets TIME_WAIT",
      ];
      let parametroRede = obterParametroPorTipo(parametros, "REDE");
      let mediaTx = obterMediaRede(historico.redeTxMedia);
      let mediaRx = obterMediaRede(historico.redeRxMedia);
      let mediaPerdidos = obterMedia(historico.redePerdidos);
      let mediaTw = obterMedia(historico.redeTw);

      let classesKpi = [
        "",
        obterClasseParametro(mediaTx, parametroRede && parametroRede.tb_min, parametroRede && parametroRede.tb_max),
        obterClasseParametro(mediaRx, parametroRede && parametroRede.tb_min, parametroRede && parametroRede.tb_max),
        obterClasseParametro(mediaPerdidos, parametroRede && parametroRede.pkt_min, parametroRede && parametroRede.pkt_max),
        obterClasseParametro(mediaTw, parametroRede && parametroRede.tw_min, parametroRede && parametroRede.tw_max),
      ];

      dadosKpi = [
        obterMomentoMaiorRecebimento(historico.dados),
        formatarRedeEmMiB(mediaTx) + " TB",
        formatarRedeEmMiB(mediaRx) + " TB",
        mediaPerdidos,
        mediaTw,
      ];

      let observacoesKpi = [
        "—",
        obterObservacaoParametro(mediaTx, parametroRede && parametroRede.tb_min, parametroRede && parametroRede.tb_max, " TB"),
        obterObservacaoParametro(mediaRx, parametroRede && parametroRede.tb_min, parametroRede && parametroRede.tb_max, " TB"),
        obterObservacaoParametro(mediaPerdidos, parametroRede && parametroRede.pkt_min, parametroRede && parametroRede.pkt_max, " pkt"),
        obterObservacaoParametro(mediaTw, parametroRede && parametroRede.tw_min, parametroRede && parametroRede.tw_max, " tw"),
      ];

      for (let i = 0; i < titulosKpi.length; i++) {
        const observacao = observacoesKpi[i] ? observacoesKpi[i] : "—";
        todasKpis += criarKPI(titulosKpi[i], dadosKpi[i], observacao, classesKpi[i]);
      }

      sessaoKpis.innerHTML = todasKpis;

      cabecalhoTabela = `
                <th>Data Hora</th>
                <th>Dados Enviados</th>
                <th>Dados Recebidos</th>
                <th>Pacotes Perdidos</th>
                <th>Sockets TIME_WAIT</th>
                <th>Status</th>
            `;

      linhasTabela = [];
      for (let i = 0; i < historico.dados.length; i++) {
        const dado = historico.dados[i];
        const statusLinha = obterStatusLinhaGeral(dado, parametros);
        linhasTabela.push({
          hora_de_captura: dado.hora_de_captura,
          status: statusLinha,
          html: `
                <tr>
                    <td>${dado.hora_de_captura}</td>
                    <td>${formatarRedeEmMiB(dado.media_dados_enviados)} TB</td>
                    <td>${formatarRedeEmMiB(dado.media_dados_recebidos)} TB</td>
                    <td>${dado.media_dados_perdidos}</td>
                    <td>${dado.media_sockets_tw}</td>
                    <td ${obterEstiloStatus(statusLinha)}>${statusLinha}</td>
                </tr>
            `,
        });
      }

      renderizarTabela();

      if (grafico) {
        const dadosTxMiB = [];
        const dadosRxMiB = [];
        for (let i = 0; i < historico.redeTxMedia.length; i++) {
          dadosTxMiB.push(tbParaMiB(historico.redeTxMedia[i]));
          dadosRxMiB.push(tbParaMiB(historico.redeRxMedia[i]));
        }

        grafico.data.labels = historico.labels;
        grafico.data.datasets = [
          {
            label: "Tx (Enviados)",
            data: dadosTxMiB,
            borderColor: "#00BCD4",
            backgroundColor: "#00BCD4",
            borderWidth: 2,
            tension: 0.4,
            fill: false,
          },
          {
            label: "Rx (Recebidos)",
            data: dadosRxMiB,
            borderColor: "#E91E63",
            backgroundColor: "#E91E63",
            borderWidth: 2,
            tension: 0.4,
            fill: false,
          },
        ];
        adicionarLinhasParametro(
          grafico.data.datasets,
          parametroRede,
          "tb_min",
          "tb_max",
          historico.labels.length,
          "Rede"
        );
        configurarEixoY(" MiB", 0, undefined);
        grafico.update();
      }
      break;
    }

    case 2: {
      titulosKpi = [
        "Momento mais utilizado",
        "Uso Médio CPU",
        "Frequência Média CPU",
      ];
      let parametroCpu = obterParametroPorTipo(parametros, "CPU");
      let mediaCpu = obterMedia(historico.cpuMedia);
      let mediaFrequencia = obterMedia(historico.cpuFrequencia);

      let classesKpi = [
        "",
        obterClasseParametro(mediaCpu, parametroCpu && parametroCpu.cpu_pct_min, parametroCpu && parametroCpu.cpu_pct_max),
        obterClasseParametro(mediaFrequencia, parametroCpu && parametroCpu.freq_min, parametroCpu && parametroCpu.freq_max),
      ];

      dadosKpi = [
        obterMomentoMaisUtilizado(historico.dados, ["porcentagem_cpu"]),
        mediaCpu + "%",
        mediaFrequencia + " GHz",
      ];

      let observacoesKpi = [
        "—",
        obterObservacaoParametro(mediaCpu, parametroCpu && parametroCpu.cpu_pct_min, parametroCpu && parametroCpu.cpu_pct_max, "%"),
        obterObservacaoParametro(mediaFrequencia, parametroCpu && parametroCpu.freq_min, parametroCpu && parametroCpu.freq_max, " GHz"),
      ];

      for (let i = 0; i < titulosKpi.length; i++) {
        const observacao = observacoesKpi[i] ? observacoesKpi[i] : "—";
        todasKpis += criarKPI(titulosKpi[i], dadosKpi[i], observacao, classesKpi[i]);
      }

      sessaoKpis.innerHTML = todasKpis;

      cabecalhoTabela = `
                <th>Data Hora</th>
                <th>CPU</th>
                <th>Frequência CPU</th>
                <th>Status</th>
            `;

      linhasTabela = [];
      for (let i = 0; i < historico.dados.length; i++) {
        const dado = historico.dados[i];
        const statusLinha = obterStatusLinhaGeral(dado, parametros);
        linhasTabela.push({
          hora_de_captura: dado.hora_de_captura,
          status: statusLinha,
          html: `
                <tr>
                    <td>${dado.hora_de_captura}</td>
                    <td>${dado.media_cpu_porcentagem}%</td>
                    <td>${dado.media_cpu_frequencia} GHz</td>
                    <td ${obterEstiloStatus(statusLinha)}>${statusLinha}</td>
                </tr>
            `,
        });
      }

      renderizarTabela();

      if (grafico) {
        grafico.data.labels = historico.labels;
        grafico.data.datasets = [
          {
            label: "CPU %",
            data: historico.cpuMedia,
            borderColor: "#2196F3",
            backgroundColor: "#2196F3",
            borderWidth: 2,
            tension: 0.4,
            fill: false,
          },
        ];
        adicionarLinhasParametro(
          grafico.data.datasets,
          parametroCpu,
          "cpu_pct_min",
          "cpu_pct_max",
          historico.labels.length,
          "Porcentagem"
        );
        configurarEixoY("%", 0, 100);
        grafico.update();
      }
      break;
    }

    case 3: {
      titulosKpi = [
        "Momento mais utilizado",
        "Uso Média RAM",
        "GB Livre RAM",
        "Uso Médio SWAP",
      ];
      let parametroRam = obterParametroPorTipo(parametros, "RAM");
      let parametroSwap = obterParametroPorTipo(parametros, "SWAP");
      let mediaRam = obterMedia(historico.ramMedia);
      let mediaLivre = obterMedia(historico.ramLivre);
      let mediaSwap = obterMedia(historico.swap);

      let classesKpi = [
        "",
        obterClasseParametro(mediaRam, parametroRam && parametroRam.ram_pct_min, parametroRam && parametroRam.ram_pct_max),
        obterClasseParametro(mediaLivre, parametroRam && parametroRam.gb_min, parametroRam && parametroRam.gb_max),
        obterClasseParametro(mediaSwap, parametroSwap && parametroSwap.swap_pct_min, parametroSwap && parametroSwap.swap_pct_max),
      ];

      dadosKpi = [
        obterMomentoMaisUtilizado(historico.dados, ["porcentagem_ram"]),
        mediaRam + "%",
        mediaLivre + " GB",
        mediaSwap + "%",
      ];

      let observacoesKpi = [
        "—",
        obterObservacaoParametro(mediaRam, parametroRam && parametroRam.ram_pct_min, parametroRam && parametroRam.ram_pct_max, "%"),
        obterObservacaoParametro(mediaLivre, parametroRam && parametroRam.gb_min, parametroRam && parametroRam.gb_max, " GB"),
        obterObservacaoParametro(mediaSwap, parametroSwap && parametroSwap.swap_pct_min, parametroSwap && parametroSwap.swap_pct_max, "%"),
      ];

      for (let i = 0; i < titulosKpi.length; i++) {
        const observacao = observacoesKpi[i] ? observacoesKpi[i] : "—";
        todasKpis += criarKPI(titulosKpi[i], dadosKpi[i], observacao, classesKpi[i]);
      }

      sessaoKpis.innerHTML = todasKpis;

      cabecalhoTabela = `
                <th>Data Hora</th>
                <th>RAM</th>
                <th>SWAP</th>
                <th>RAM Disponível</th>
                <th>Status</th>
            `;

      linhasTabela = [];
      for (let i = 0; i < historico.dados.length; i++) {
        const dado = historico.dados[i];
        const statusLinha = obterStatusLinhaGeral(dado, parametros);
        linhasTabela.push({
          hora_de_captura: dado.hora_de_captura,
          status: statusLinha,
          html: `
                <tr>
                    <td>${dado.hora_de_captura}</td>
                    <td>${dado.media_ram_porcentagem}%</td>
                    <td>${dado.media_swap_porcentagem}%</td>
                    <td>${dado.media_ram_disponivel} GB</td>
                    <td ${obterEstiloStatus(statusLinha)}>${statusLinha}</td>
                </tr>
            `,
        });
      }

      renderizarTabela();

      if (grafico) {
        grafico.data.labels = historico.labels;
        grafico.data.datasets = [
          {
            label: "RAM %",
            data: historico.ramMedia,
            borderColor: "#4CAF50",
            backgroundColor: "#4CAF50",
            borderWidth: 2,
            tension: 0.4,
            fill: false,
          },
          {
            label: "SWAP %",
            data: historico.swap,
            borderColor: "#9C27B0",
            backgroundColor: "#9C27B0",
            borderWidth: 2,
            tension: 0.4,
            fill: false,
          },
        ];
        adicionarLinhasParametro(
          grafico.data.datasets,
          parametroRam,
          "ram_pct_min",
          "ram_pct_max",
          historico.labels.length,
          "Porcentagem"
        );
        configurarEixoY("%", 0, 100);
        grafico.update();
      }
      break;
    }

    case 4: {
      titulosKpi = [
        "Momento mais utilizado",
        "Uso Média Disco",
        "GB Livre Disco",
        "Quantidade requisição (Escrita)",
        "Quantidade requisição (Leitura)",
      ];
      let parametroDisco = obterParametroPorTipo(parametros, "DISCO");
      let mediaDisco = obterMedia(historico.discoMedia);
      let mediaLivre = obterMedia(historico.discoLivre);
      let mediaEscrita = obterMedia(historico.discoEscrita);
      let mediaLeitura = obterMedia(historico.discoLeitura);

      let classesKpi = [
        "",
        obterClasseParametro(mediaDisco, parametroDisco && parametroDisco.disco_pct_min, parametroDisco && parametroDisco.disco_pct_max),
        obterClasseParametro(mediaLivre, parametroDisco && parametroDisco.pb_min, parametroDisco && parametroDisco.pb_max),
        obterClasseParametro(mediaEscrita, parametroDisco && parametroDisco.req_min, parametroDisco && parametroDisco.req_max),
        obterClasseParametro(mediaLeitura, parametroDisco && parametroDisco.req_min, parametroDisco && parametroDisco.req_max),
      ];

      dadosKpi = [
        obterMomentoMaisUtilizado(historico.dados, ["porcentagem_disco"]),
        mediaDisco + "%",
        mediaLivre + " GB",
        mediaEscrita,
        mediaLeitura,
      ];

      let observacoesKpi = [
        "—",
        obterObservacaoParametro(mediaDisco, parametroDisco && parametroDisco.disco_pct_min, parametroDisco && parametroDisco.disco_pct_max, "%"),
        obterObservacaoParametro(mediaLivre, parametroDisco && parametroDisco.pb_min, parametroDisco && parametroDisco.pb_max, " GB"),
        obterObservacaoParametro(mediaEscrita, parametroDisco && parametroDisco.req_min, parametroDisco && parametroDisco.req_max, " req"),
        obterObservacaoParametro(mediaLeitura, parametroDisco && parametroDisco.req_min, parametroDisco && parametroDisco.req_max, " req"),
      ];

      for (let i = 0; i < titulosKpi.length; i++) {
        const observacao = observacoesKpi[i] ? observacoesKpi[i] : "—";
        todasKpis += criarKPI(titulosKpi[i], dadosKpi[i], observacao, classesKpi[i]);
      }

      sessaoKpis.innerHTML = todasKpis;

      cabecalhoTabela = `
                <th>Data Hora</th>
                <th>Disco</th>
                <th>Disco Disponível</th>
                <th>Dados Enviados</th>
                <th>Dados Recebidos</th>
                <th>Status</th>
            `;

      linhasTabela = [];
      for (let i = 0; i < historico.dados.length; i++) {
        const dado = historico.dados[i];
        const statusLinha = obterStatusLinhaGeral(dado, parametros);
        linhasTabela.push({
          hora_de_captura: dado.hora_de_captura,
          status: statusLinha,
          html: `
                <tr>
                    <td>${dado.hora_de_captura}</td>
                    <td>${dado.media_disco_porcentagem}%</td>
                    <td>${dado.media_disco_disponivel} GB</td>
                    <td>${dado.media_qtd_requisicao_escrita}</td>
                    <td>${dado.media_qtd_requisicao_leitura}</td>
                    <td ${obterEstiloStatus(statusLinha)}>${statusLinha}</td>
                </tr>
            `,
        });
      }

      renderizarTabela();

      if (grafico) {
        grafico.data.labels = historico.labels;
        grafico.data.datasets = [
          {
            label: "Escrita",
            data: historico.discoEscrita,
            borderColor: "#FF9800",
            backgroundColor: "#FF9800",
            borderWidth: 2,
            tension: 0.4,
            fill: false,
          },
          {
            label: "Leitura",
            data: historico.discoLeitura,
            borderColor: "#3F51B5",
            backgroundColor: "#3F51B5",
            borderWidth: 2,
            tension: 0.4,
            fill: false,
          },
        ];
        adicionarLinhasParametro(
          grafico.data.datasets,
          parametroDisco,
          "req_min",
          "req_max",
          historico.labels.length,
          "Requisições"
        );
        configurarEixoY(" req", 0, undefined);
        grafico.update();
      }
      break;
    }
  }
}

function prefixoEmpresa(razaoSocial) {
  return razaoSocial.toLowerCase().replaceAll(" ", "_");
}

async function buscarRazaoSocial() {
  const mainframes = await api.get("/mainframe/empresa/" + ID_EMPRESA);

  for (let i = 0; i < mainframes.length; i++) {
    if (String(mainframes[i].id_mainframe) === String(ID_MAINFRAME)) {
      return mainframes[i].nome_empresa;
    }
  }

  return null;
}

async function baixarRelatorio() {
  const botao = document.querySelector("#btn-gerar-relatorio");
  const aviso = document.querySelector("#aviso-monitoramento");
  const htmlOriginal = botao.innerHTML;

  botao.disabled = true;
  botao.innerHTML = '<i class="fa-solid fa-file-pdf"></i> Gerando...';
  aviso.textContent = "Gerando relatório...";

  try {
    const hostname = nomeMainframe.textContent.trim();
    if (!hostname) throw new Error("Mainframe não carregado.");

    const razaoSocial = await buscarRazaoSocial();
    if (!razaoSocial) throw new Error("Empresa não encontrada.");

    const configuracao = await api.get("/config/relatorio");
    const urlRelatorio = configuracao.url;
    const resposta = await fetch(urlRelatorio, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        empresa: prefixoEmpresa(razaoSocial),
        hostname: hostname,
        idMainframe: String(ID_MAINFRAME),
      }),
    });

    if (!resposta.ok) {
      throw new Error(`Erro ${resposta.status} ao chamar a Lambda.`);
    }

    const dados = await resposta.json();
    const textoPdf = atob(dados.pdf);
    const bytes = new Uint8Array(textoPdf.length);
    for (let i = 0; i < textoPdf.length; i++) {
      bytes[i] = textoPdf.charCodeAt(i);
    }
    const url = URL.createObjectURL(
      new Blob([bytes], { type: "application/pdf" })
    );

    const link = document.createElement("a");
    link.href = url;
    link.download = dados.nomeArquivo || `relatorio-${hostname}.pdf`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);

    aviso.textContent = "Relatório baixado com sucesso.";
  } catch (erro) {
    console.error(erro);
    aviso.textContent = "Não foi possível gerar o relatório: " + erro.message;
  } finally {
    botao.disabled = false;
    botao.innerHTML = htmlOriginal;
  }
}

function configurarBotaoRelatorio() {
  const botao = document.querySelector("#btn-gerar-relatorio");
  if (botao) botao.addEventListener("click", baixarRelatorio);
}

async function inicializarPagina() {
  configurarBotaoRelatorio();

  Chart.register(pluginMomentosDestacados);

  const ctx = document.getElementById("grafico").getContext("2d");

  grafico = new Chart(ctx, {
    type: "line",
    data: {
      labels: intervaloTempo,
      datasets: [
        {
          label: "CPU",
          data: dadosCpu,
          borderColor: "#2196F3",
          backgroundColor: "#2196F3",
          borderWidth: 2,
          tension: 0.4,
          fill: false,
        },
        {
          label: "RAM",
          data: dadosRam,
          borderColor: "#4CAF50",
          backgroundColor: "#4CAF50",
          borderWidth: 2,
          tension: 0.4,
          fill: false,
        },
        {
          label: "SWAP",
          data: dadosSwap,
          borderColor: "#9C27B0",
          backgroundColor: "#9C27B0",
          borderWidth: 2,
          tension: 0.4,
          fill: false,
        },
        {
          label: "Disco",
          data: dadosDisco,
          borderColor: "#FF9800",
          backgroundColor: "#FF9800",
          borderWidth: 2,
          tension: 0.4,
          fill: false,
        },
      ],
    },
    options: {
      responsive: true,
      plugins: {
        legend: {
          position: "top",
          labels: {
            boxWidth: 12,
            usePointStyle: true,
            padding: 25,
            boxPadding: 8,
          },
        },
      },
      scales: {
        y: {
          min: 0,
          max: 100,
          ticks: {
            callback: function (value) {
              return value + "%";
            },
          },
          grid: {
            color: "#eee",
          },
        },
        x: {
          grid: {
            display: false,
          },
        },
      },
    },
  });

  const filtroComponente = document.querySelector("#filtro-componente-tabela");
  if (filtroComponente) {
    filtroComponente.addEventListener("change", function (evento) {
      trocarMonitoramento(Number(evento.target.value));
    });
  }

  const filtroStatus = document.querySelector("#filtro-status-tabela");
  if (filtroStatus) filtroStatus.addEventListener("change", renderizarTabela);

  const filtroTempo = document.querySelector("#filtro-tempo-tabela");
  if (filtroTempo) filtroTempo.addEventListener("change", renderizarTabela);

  trocarTempo(0);
  setInterval(function () {
    trocarMonitoramento(sessaoAtual);
  }, 60000);
}

inicializarPagina();
