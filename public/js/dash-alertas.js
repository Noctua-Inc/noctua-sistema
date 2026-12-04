const idEmpresa = sessionStorage.getItem('idEmpresa');

let DADOS_ALERTAS = [];
let alertasDaEmpresa = [];
let mainframesDaEmpresa = [];
let requisicaoDiagnostico = 0;
const TAMANHO_PAGINA_ALERTAS = 100;
let limiteTabela = TAMANHO_PAGINA_ALERTAS;
const filtroMainframe = document.getElementById("filtro-mainframe");
const filtroLocalizacao = document.getElementById("filtro-localizacao");
const filtroTabela = document.getElementById("filtro-mainframe-tabela");
const mostrarMais = document.getElementById("carregar-mais-alertas");
const avisoAlertas = document.getElementById("aviso-alertas");
const formatarHora = new Intl.DateTimeFormat("pt-BR", {
    timeZone: "America/Sao_Paulo", hour: "2-digit", minute: "2-digit",
});

const alertasCriticos = document.getElementById("kpi-ativos");
const mainframesAfetados = document.getElementById("kpi-mainframes");
const mainframeMaisCritico = document.getElementById("kpi-prioridade");
const alertaMaisAntigo = document.getElementById("kpi-antigo");

const corCritica = '#dc3652';
const corAlta = '#f48235';
const corModerada = '#efbf48';

async function carregarAlertas() {
    if (!idEmpresa) throw new Error('Empresa não identificada na sessão.');

    const caminho = `/api/gold/empresa/${encodeURIComponent(idEmpresa)}/alertas.json`;
    const resposta = await fetch(caminho, { cache: 'no-store' });
    if (resposta.status === 404) {
        throw new Error("A ETL ainda não publicou os alertas desta empresa.");
    }
    if (!resposta.ok) throw new Error("Falha ao carregar alertas (HTTP " + resposta.status + ").");

    const dados = await resposta.json();
    if (!Array.isArray(dados?.alertas)) throw new Error('O JSON de alertas está em formato inválido.');

    return dados.alertas.filter(alerta => alerta?.hostname && alerta?.componente);
}

function atualizarUltimaAtualizacao() {
    const elemento = document.getElementById('data-atualizacao');
    let ultimoHorario = null;

    for (const alerta of DADOS_ALERTAS) {
        const horario = Date.parse(alerta.data_hora);
        if (Number.isFinite(horario) && (ultimoHorario === null || horario > ultimoHorario)) {
            ultimoHorario = horario;
        }
    }

    if (ultimoHorario === null) {
        elemento.textContent = '—';
        elemento.removeAttribute('datetime');
        return;
    }

    const data = new Date(ultimoHorario);
    elemento.dateTime = data.toISOString();
    elemento.textContent = data.toLocaleString('pt-BR', {
        dateStyle: 'short',
        timeStyle: 'short',
        timeZone: 'America/Sao_Paulo'
    });
}

function contarAlertas() {
    let contador = 0;
    const alertas = DADOS_ALERTAS;

    for (let i = 0; i < alertas.length; i++) {
        const alerta = alertas[i];

        if (alerta.prioridade == "CRITICA") {
            contador++;
        }
    }

    return contador;
}

function contarMainframesAfetados() {
    const alertas = DADOS_ALERTAS;
    const hostnames = [];

    for (const a of alertas) {
        if (!hostnames.includes(a.hostname)) {
            hostnames.push(a.hostname);
        }
    }

    return hostnames;
}

function contarPorPrioridade() {
    const alertas = DADOS_ALERTAS;
    const contagem = { mainframes: [] };

    for (const hostname of contarMainframesAfetados()) {
        const mainframe = { hostname, CRITICA: 0, ALTA: 0, MODERADA: 0 };

        for (const alerta of alertas) {
            if (alerta.hostname !== hostname) continue;

            if (alerta.prioridade === "CRITICA") {
                mainframe.CRITICA++;
            }
            else if (alerta.prioridade === "ALTA") {
                mainframe.ALTA++;
            }
            else if (alerta.prioridade === "MODERADA") {
                mainframe.MODERADA++;
            }
        }

        contagem.mainframes.push(mainframe);
    }

    return contagem;
}

function ordenarPrioridade() {
    const mainframes = contarPorPrioridade().mainframes;

    for (let i = 0; i < mainframes.length - 1; i++) {
        let maior = i;

        for (let j = i + 1; j < mainframes.length; j++) {
            const atual = mainframes[j];
            const m = mainframes[maior];

            if (atual.CRITICA > m.CRITICA) {
                maior = j;

            } else if (atual.CRITICA === m.CRITICA) {

                if (atual.ALTA > m.ALTA) {
                    maior = j;

                } else if (atual.ALTA === m.ALTA) {

                    if (atual.MODERADA > m.MODERADA) {
                        maior = j;
                    }
                }
            }
        }

        let aux = mainframes[maior];
        mainframes[maior] = mainframes[i];
        mainframes[i] = aux;
    }

    return mainframes;

}

function tempoAlertas() {
    const alertas = DADOS_ALERTAS;
    const agora = Date.now();
    for (const alerta of alertas) {
        alerta.duracao = calcularDuracaoEmMinutos(alerta, agora);
    }
}

function ordenarPorTempo() {
    tempoAlertas();
    const alertas = DADOS_ALERTAS.filter(alerta => Number.isFinite(alerta.duracao));

    for (let i = 0; i < alertas.length - 1; i++) {
        let maior = i;

        for (let j = i + 1; j < alertas.length; j++) {
            if (Date.parse(alertas[j].data_hora) < Date.parse(alertas[maior].data_hora)) {
                maior = j;
            }
        }

        let aux = alertas[maior];
        alertas[maior] = alertas[i];
        alertas[i] = aux;
    }

    return alertas;
}

function calcularDuracaoEmMinutos(alerta, agora = Date.now()) {
    const inicio = Date.parse(alerta.data_hora);

    if (!Number.isFinite(inicio)) return null;

    const duracaoEmMs = agora - inicio;
    return Math.max(0, Math.trunc(duracaoEmMs / 60000));
}

function preencherKpi() {
    const alertaAntigo = ordenarPorTempo()[0];
    alertaMaisAntigo.innerText = "—";
    if (alertaAntigo) {
        const horas = Math.trunc(alertaAntigo.duracao / 60);
        const minutos = alertaAntigo.duracao % 60;
        alertaMaisAntigo.innerText = `${horas}h${String(minutos).padStart(2, "0")}`;
    }

    alertasCriticos.innerText = contarAlertas();
    mainframeMaisCritico.innerText = ordenarPrioridade()[0]?.hostname ?? "—";

    const afetados = contarMainframesAfetados().length;
    mainframesAfetados.innerText = mainframesDaEmpresa.length ? afetados + " / " + mainframesDaEmpresa.length : afetados;
}

//======== GRÁFICO==================

function graficoPrioridade() {
    if (typeof Chart !== 'function') return;

    const mainframes = ordenarPrioridade().slice(0, 6);

    new Chart(document.getElementById('grafico-prioridade'), {
        type: 'bar',
        data: {
            labels: mainframes.map(mainframe => mainframe.hostname),
            datasets: [
                { label: 'Crítica', data: mainframes.map(mainframe => mainframe.CRITICA), backgroundColor: corCritica },
                { label: 'Alta', data: mainframes.map(mainframe => mainframe.ALTA), backgroundColor: corAlta },
                { label: 'Moderada', data: mainframes.map(mainframe => mainframe.MODERADA), backgroundColor: corModerada }
            ]
        },
        options: {
            indexAxis: 'y',
            maintainAspectRatio: false,
            animation: true,
            scales: {
                x: {
                    stacked: true,
                    ticks: { precision: 0 },
                    title: { display: true, text: 'Alertas' }
                },
                y: { stacked: true, ticks: { autoSkip: false } }
            }
        }
    });
}

function graficoDeDistribuicao() {
    if (typeof Chart !== "function") return;
    const mainframes = ordenarPrioridade();
    const componentes = ['CPU', 'RAM', 'DISCO', 'SWAP'];
    const hostnames = [];
    const datasets = [];

    for (let mainframe of mainframes) {
        hostnames.push(mainframe.hostname);
    }

    for (let i = 0; i < componentes.length; i++) {
        const valores = [];
        const cores = [];
        const quantidades = [];

        for (let hostname of hostnames) {
            let quantidade = 0;

            for (let alerta of DADOS_ALERTAS) {
                if (alerta.hostname === hostname &&
                    alerta.componente === componentes[i]) {

                    quantidade++;
                }
            }

            quantidades.push(quantidade);
            valores.push([i, i + 1]);

            if (quantidade === 0) {
                cores.push('#f3f4f6');
            } else if (quantidade <= 2) {
                cores.push('#ffdc67');
            } else if (quantidade <= 4) {
                cores.push('#fb8a36');
            } else {
                cores.push('#bd202d');
            }
        }

        datasets.push({
            label: componentes[i],
            data: valores,
            quantidades: quantidades,
            backgroundColor: cores,
            borderColor: '#fff',
            borderWidth: 1,
            borderSkipped: false,
            grouped: false,
            barThickness: 28
        });
    }

    const canvas = document.getElementById('grafico-mapa');

    document.getElementById('mapa-componentes-vazio').hidden =
        hostnames.length > 0;

    document.getElementById('mapa-componentes').hidden =
        hostnames.length === 0;

    if (hostnames.length === 0) {
        return;
    }

    canvas.parentElement.style.height =
        (hostnames.length * 30 + 36) + 'px';

    new Chart(canvas, {
        type: 'bar',
        data: {
            labels: hostnames,
            datasets: datasets
        },
        options: {
            indexAxis: 'y',
            maintainAspectRatio: false,
            animation: true,
            scales: {
                x: {
                    position: 'top',
                    min: 0,
                    max: 4,
                    grid: {
                        display: false
                    },
                    afterBuildTicks: function (eixo) {
                        eixo.ticks = [];

                        for (let i = 0; i < componentes.length; i++) {
                            eixo.ticks.push({ value: i + 0.5 });
                        }
                    },
                    ticks: {
                        autoSkip: false,
                        callback: function (valor) {
                            return componentes[Math.floor(valor)];
                        }
                    }
                },
                y: {
                    grid: {
                        display: false
                    }
                }
            },
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    callbacks: {
                        label: function (item) {
                            return item.dataset.quantidades[item.dataIndex]
                                + ' alertas';
                        }
                    }
                }
            }
        },
        plugins: [{
            id: 'numerosMapa',

            afterDatasetsDraw: function (grafico) {
                const ctx = grafico.ctx;

                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.font = '12px sans-serif';

                for (let i = 0; i < datasets.length; i++) {
                    const celulas = grafico.getDatasetMeta(i).data;

                    for (let j = 0; j < celulas.length; j++) {
                        const celula = celulas[j];
                        const quantidade = datasets[i].quantidades[j];

                        const x = (celula.base + celula.x) / 2;
                        const y = celula.y;

                        if (quantidade >= 3) {
                            ctx.fillStyle = '#fff';
                        } else {
                            ctx.fillStyle = '#1a1f71';
                        }

                        ctx.fillText(quantidade, x, y);
                    }
                }
            }
        }]
    });
}

function graficoTempo() {
    if (typeof Chart !== 'function') return;

    const quantidades = [0, 0, 0, 0, 0];
    const agora = Date.now();

    for (const alerta of DADOS_ALERTAS) {
        const duracao = calcularDuracaoEmMinutos(alerta, agora);
        if (duracao === null) continue;

        if (duracao <= 15) {
            quantidades[0]++;
        } else if (duracao <= 30) {
            quantidades[1]++;
        } else if (duracao <= 60) {
            quantidades[2]++;
        } else if (duracao <= 120) {
            quantidades[3]++;
        } else {
            quantidades[4]++;
        }
    }

    new Chart(document.getElementById('grafico-tempo'), {
        type: 'bar',
        data: {
            labels: ['0–15 min', '15–30 min', '30–60 min', '1–2 h', '> 2 h'],
            datasets: [{
                label: 'Alertas',
                data: quantidades,
                backgroundColor: [corModerada, corModerada, corAlta, corAlta, corCritica]
            }]
        },
        options: {
            maintainAspectRatio: false,
            animation: false,
            plugins: { legend: { display: false } },
            scales: { y: { beginAtZero: true, ticks: { precision: 0 } } }
        }
    });
}

function formatarPercentual(valor) {
    return Number.isFinite(valor) ? valor.toLocaleString("pt-BR", { maximumFractionDigits: 2 }) + "%" : "—";
}

function limitesDoAlerta(alerta) {
    return [alerta.limite_min, alerta.limite_max].filter(Number.isFinite).map(formatarPercentual).join(" a ") || "—";
}

function localizar(hostname) {
    return mainframesDaEmpresa.find(mainframe => mainframe.hostname === hostname)?.localizacao_nome ?? "";
}

function preencherFiltro(campo, valores, padrao) {
    const selecionado = campo.value;
    campo.replaceChildren(new Option(padrao, ""));
    for (const valor of [...new Set(valores)].sort((a, b) => a.localeCompare(b, "pt-BR"))) {
        campo.add(new Option(valor, valor));
    }
    campo.value = valores.includes(selecionado) ? selecionado : "";
}

function preencherTabela() {
    const corpo = document.getElementById("corpo-alertas");
    corpo.replaceChildren();
    const alertas = DADOS_ALERTAS.filter(alerta => !filtroTabela.value || alerta.hostname === filtroTabela.value);
    alertas.sort((a, b) => (Date.parse(b.data_hora) || 0) - (Date.parse(a.data_hora) || 0));
    const recorte = document.getElementById("recorte-tabela");
    recorte.hidden = false;
    recorte.textContent = alertas.length ? `${alertas.length.toLocaleString("pt-BR")} alertas encontrados` : "Nenhum alerta no recorte.";
    for (const alerta of alertas.slice(0, limiteTabela)) {
        const linha = corpo.insertRow();
        const botao = document.createElement("button");
        botao.type = "button";
        botao.className = "abrir-diagnostico";
        botao.textContent = alerta.hostname;
        botao.setAttribute("aria-label", `Ver alerta de ${alerta.componente} em ${alerta.hostname}`);
        botao.addEventListener("click", () => exibirDiagnostico(alerta));
        linha.insertCell().append(botao);
        const duracao = calcularDuracaoEmMinutos(alerta);
        const dados = [
            alerta.componente, alerta.prioridade, formatarPercentual(alerta.valor), limitesDoAlerta(alerta),
            duracao === null ? "—" : `${Math.trunc(duracao / 60)}h ${duracao % 60}min`,
            localizar(alerta.hostname) || "—",
        ];
        for (const valor of dados) linha.insertCell().textContent = valor;
    }
    mostrarMais.hidden = alertas.length <= limiteTabela;
    if (!mostrarMais.hidden) recorte.textContent += `. Exibindo os ${limiteTabela} mais recentes.`;
}

async function exibirDiagnostico(alerta) {
    const requisicao = ++requisicaoDiagnostico;
    document.getElementById("diagnostico").hidden = false;
    document.getElementById("diagnostico-componente").textContent = `${alerta.hostname} · ${alerta.componente}`;
    document.getElementById("diagnostico-gravidade").textContent = alerta.prioridade;
    const detalhes = document.getElementById("dados-diagnostico");
    detalhes.replaceChildren();
    const horario = Date.parse(alerta.data_hora);
    for (const [rotulo, valor] of [
        ["Medição", formatarPercentual(alerta.valor)],
        ["Limites", limitesDoAlerta(alerta)],
        ["Detectado em", Number.isFinite(horario) ? new Date(horario).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" }) : "—"],
    ]) {
        const termo = document.createElement("dt");
        termo.textContent = rotulo;
        const descricao = document.createElement("dd");
        descricao.textContent = valor;
        const linha = document.createElement("div");
        linha.append(termo, descricao);
        detalhes.append(linha);
    }
    document.getElementById("titulo-diagnostico").focus();
    const painel = document.getElementById("painel-historico");
    const aviso = document.getElementById("aviso-historico");
    painel.hidden = true;
    aviso.textContent = "Carregando histórico do mainframe…";
    if (typeof Chart !== "function" || !Number.isFinite(horario)) {
        aviso.textContent = "Gráfico de histórico indisponível.";
        return;
    }
    try {
        const dados = await api.get(
            `/gold/empresa/${encodeURIComponent(idEmpresa)}/${encodeURIComponent(alerta.hostname)}/monitoramento/historico.json`
        );
        if (requisicao !== requisicaoDiagnostico) return;
        const colunaHorario = dados.colunas.indexOf("horario");
        const colunaMetrica = dados.colunas.indexOf(alerta.componente.toLowerCase());
        const minutoAlerta = Math.floor(horario / 60000) * 60000;
        const pontos = dados.amostras.filter(linha => {
            const instante = Date.parse(linha[colunaHorario]);
            return Number.isFinite(linha[colunaMetrica]) && instante > minutoAlerta - 3600000 && instante <= minutoAlerta;
        });
        if (pontos.length === 0) {
            aviso.textContent = "Sem histórico desse componente na hora do alerta.";
            return;
        }

        const canvas = document.getElementById("grafico-historico");
        Chart.getChart(canvas)?.destroy();
        const labels = pontos.map(linha => formatarHora.format(new Date(linha[colunaHorario])));
        const series = [
            { label: "Utilização média por minuto", data: pontos.map(linha => linha[colunaMetrica]), borderColor: "#1a1f71" },
        ];
        for (const [rotulo, valor] of [["Limite mínimo", alerta.limite_min], ["Limite máximo", alerta.limite_max]]) {
            if (Number.isFinite(valor)) series.push({ label: rotulo, data: labels.map(() => valor), borderColor: "#d74b41", borderDash: [5, 4] });
        }
        painel.hidden = false;
        aviso.textContent = "";
        new Chart(canvas, {
            type: "line",
            data: { labels, datasets: series },
            options: { maintainAspectRatio: false, scales: { y: { min: 0, max: 100 } } },
        });
    } catch (erro) {
        if (requisicao === requisicaoDiagnostico) aviso.textContent = erro.message;
    }
}

function aplicarFiltros() {
    DADOS_ALERTAS = alertasDaEmpresa.filter(alerta =>
        (!filtroMainframe.value || alerta.hostname === filtroMainframe.value) &&
        (!filtroLocalizacao.value || localizar(alerta.hostname) === filtroLocalizacao.value)
    );
    preencherFiltro(filtroTabela, contarMainframesAfetados(), "Todos");
    limiteTabela = TAMANHO_PAGINA_ALERTAS;
    preencherTabela();
    preencherKpi();
    document.getElementById("diagnostico").hidden = true;
    requisicaoDiagnostico++;
    if (typeof Chart === "function") {
        for (const id of ["grafico-prioridade", "grafico-mapa", "grafico-tempo"]) Chart.getChart(id)?.destroy();
        graficoPrioridade();
        graficoDeDistribuicao();
        graficoTempo();
    }
}

async function iniciarAlertas() {
    avisoAlertas.textContent = "Carregando os alertas…";
    const [alertas, mainframes] = await Promise.allSettled([
        carregarAlertas(),
        idEmpresa ? api.get(`/mainframe/empresa/${encodeURIComponent(idEmpresa)}`) : [],
    ]);
    if (alertas.status === "rejected") throw alertas.reason;
    alertasDaEmpresa = alertas.value;
    if (mainframes.status === "fulfilled" && Array.isArray(mainframes.value)) mainframesDaEmpresa = mainframes.value;
    preencherFiltro(filtroMainframe, [
        ...mainframesDaEmpresa.map(mainframe => mainframe.hostname),
        ...alertasDaEmpresa.map(alerta => alerta.hostname),
    ], "Todos os mainframes");
    preencherFiltro(filtroLocalizacao, mainframesDaEmpresa.map(mainframe => mainframe.localizacao_nome).filter(Boolean), "Todas as localizações");
    avisoAlertas.textContent = alertasDaEmpresa.length ? "" : "Nenhum alerta registrado para esta empresa.";
    DADOS_ALERTAS = alertasDaEmpresa;
    atualizarUltimaAtualizacao();
    aplicarFiltros();
    filtroMainframe.addEventListener("change", aplicarFiltros);
    filtroLocalizacao.addEventListener("change", aplicarFiltros);
    filtroTabela.addEventListener("change", () => {
        limiteTabela = TAMANHO_PAGINA_ALERTAS;
        preencherTabela();
    });
    mostrarMais.addEventListener("click", () => {
        limiteTabela += TAMANHO_PAGINA_ALERTAS;
        preencherTabela();
    });
}

iniciarAlertas().catch(erro => { avisoAlertas.textContent = erro.message; });
