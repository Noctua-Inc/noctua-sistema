const idEmpresa = sessionStorage.getItem('idEmpresa');

const DADOS_ALERTAS = [
    
    // { "id_alerta": "1/1/são_paulo_tech_school/02-silver/Naleto/Naleto_2026-11-30_19-53.csv#1-CPU-2", "id": 1, "hostname": "Naleto", "componente": "CPU", "valor": 89.3, "limite_min": 0.0, "limite_max": 85.0, "data_hora": "2026-11-30T19:53:00-03:00", "empresa": "São Paulo Tech School", "prioridade": "MODERADA" },
    // { "id_alerta": "1/2/são_paulo_tech_school/02-silver/MF-TECH-002/MF-TECH-002_2026-11-30_19-50.csv#2-RAM-3", "id": 2, "hostname": "MF-TECH-002", "componente": "RAM", "valor": 91.2, "limite_min": 10.0, "limite_max": 90.0, "data_hora": "2026-11-30T19:50:00-03:00", "empresa": "São Paulo Tech School", "prioridade": "MODERADA" },
    // { "id_alerta": "1/5/são_paulo_tech_school/02-silver/MF-TECH-005/MF-TECH-005_2026-11-30_19-47.csv#1-CPU-4", "id": 5, "hostname": "MF-TECH-005", "componente": "CPU", "valor": 91.4, "limite_min": 0.0, "limite_max": 85.0, "data_hora": "2026-11-30T19:47:00-03:00", "empresa": "São Paulo Tech School", "prioridade": "ALTA" },
    // { "id_alerta": "1/1/são_paulo_tech_school/02-silver/Naleto/Naleto_2026-11-30_19-46.csv#1-CPU-5", "id": 1, "hostname": "Naleto", "componente": "CPU", "valor": 88.6, "limite_min": 0.0, "limite_max": 85.0, "data_hora": "2026-11-30T19:46:00-03:00", "empresa": "São Paulo Tech School", "prioridade": "MODERADA" },
    // { "id_alerta": "1/5/são_paulo_tech_school/02-silver/MF-TECH-005/MF-TECH-005_2026-11-30_19-41.csv#1-CPU-6", "id": 5, "hostname": "MF-TECH-005", "componente": "CPU", "valor": 88.1, "limite_min": 0.0, "limite_max": 85.0, "data_hora": "2026-11-30T19:41:00-03:00", "empresa": "São Paulo Tech School", "prioridade": "MODERADA" },
    // { "id_alerta": "1/5/são_paulo_tech_school/02-silver/MF-TECH-005/MF-TECH-005_2026-11-30_19-40.csv#4-SWAP-7", "id": 5, "hostname": "MF-TECH-005", "componente": "SWAP", "valor": 83.6, "limite_min": 0.0, "limite_max": 70.0, "data_hora": "2026-11-30T19:40:00-03:00", "empresa": "São Paulo Tech School", "prioridade": "CRITICA" },
    // { "id_alerta": "1/3/são_paulo_tech_school/02-silver/MF-TECH-003/MF-TECH-003_2026-11-30_19-37.csv#1-CPU-8", "id": 3, "hostname": "MF-TECH-003", "componente": "CPU", "valor": 95.5, "limite_min": 0.0, "limite_max": 85.0, "data_hora": "2026-11-30T19:37:00-03:00", "empresa": "São Paulo Tech School", "prioridade": "CRITICA" },
    // { "id_alerta": "1/3/são_paulo_tech_school/02-silver/MF-TECH-003/MF-TECH-003_2026-11-30_19-34.csv#3-DISCO-9", "id": 3, "hostname": "MF-TECH-003", "componente": "DISCO", "valor": 1.1, "limite_min": 5.0, "limite_max": 80.0, "data_hora": "2026-11-30T19:34:00-03:00", "empresa": "São Paulo Tech School", "prioridade": "MODERADA" },
    // { "id_alerta": "1/3/são_paulo_tech_school/02-silver/MF-TECH-003/MF-TECH-003_2026-11-30_19-31.csv#1-CPU-10", "id": 3, "hostname": "MF-TECH-003", "componente": "CPU", "valor": 90.8, "limite_min": 0.0, "limite_max": 85.0, "data_hora": "2026-11-30T19:31:00-03:00", "empresa": "São Paulo Tech School", "prioridade": "ALTA" },
    // { "id_alerta": "1/3/são_paulo_tech_school/02-silver/MF-TECH-003/MF-TECH-003_2026-11-30_19-26.csv#3-DISCO-11", "id": 3, "hostname": "MF-TECH-003", "componente": "DISCO", "valor": 85.4, "limite_min": 5.0, "limite_max": 80.0, "data_hora": "2026-11-30T19:26:00-03:00", "empresa": "São Paulo Tech School", "prioridade": "ALTA" },
    // { "id_alerta": "1/1/são_paulo_tech_school/02-silver/Naleto/Naleto_2026-11-30_19-23.csv#4-SWAP-12", "id": 1, "hostname": "Naleto", "componente": "SWAP", "valor": 73.9, "limite_min": 0.0, "limite_max": 70.0, "data_hora": "2026-11-30T19:23:00-03:00", "empresa": "São Paulo Tech School", "prioridade": "MODERADA" },
    // { "id_alerta": "1/4/são_paulo_tech_school/02-silver/MF-TECH-004/MF-TECH-004_2026-11-30_19-20.csv#1-CPU-13", "id": 4, "hostname": "MF-TECH-004", "componente": "CPU", "valor": 89.5, "limite_min": 0.0, "limite_max": 85.0, "data_hora": "2026-11-30T19:20:00-03:00", "empresa": "São Paulo Tech School", "prioridade": "MODERADA" },
    // { "id_alerta": "1/5/são_paulo_tech_school/02-silver/MF-TECH-005/MF-TECH-005_2026-11-30_19-17.csv#3-DISCO-14", "id": 5, "hostname": "MF-TECH-005", "componente": "DISCO", "valor": 84.0, "limite_min": 5.0, "limite_max": 80.0, "data_hora": "2026-11-30T19:17:00-03:00", "empresa": "São Paulo Tech School", "prioridade": "MODERADA" },
    // { "id_alerta": "1/1/são_paulo_tech_school/02-silver/Naleto/Naleto_2026-11-30_19-14.csv#1-CPU-15", "id": 1, "hostname": "Naleto", "componente": "CPU", "valor": 88.6, "limite_min": 0.0, "limite_max": 85.0, "data_hora": "2026-11-30T19:14:00-03:00", "empresa": "São Paulo Tech School", "prioridade": "MODERADA" },
    // { "id_alerta": "1/3/são_paulo_tech_school/02-silver/MF-TECH-003/MF-TECH-003_2026-11-30_19-13.csv#1-CPU-16", "id": 3, "hostname": "MF-TECH-003", "componente": "CPU", "valor": 98.0, "limite_min": 0.0, "limite_max": 85.0, "data_hora": "2026-11-30T19:13:00-03:00", "empresa": "São Paulo Tech School", "prioridade": "CRITICA" },
    // { "id_alerta": "1/4/são_paulo_tech_school/02-silver/MF-TECH-004/MF-TECH-004_2026-11-30_19-09.csv#3-DISCO-17", "id": 4, "hostname": "MF-TECH-004", "componente": "DISCO", "valor": 92.8, "limite_min": 5.0, "limite_max": 80.0, "data_hora": "2026-11-30T19:09:00-03:00", "empresa": "São Paulo Tech School", "prioridade": "CRITICA" },
    // { "id_alerta": "1/3/são_paulo_tech_school/02-silver/MF-TECH-003/MF-TECH-003_2026-11-30_19-06.csv#2-RAM-18", "id": 3, "hostname": "MF-TECH-003", "componente": "RAM", "valor": 93.7, "limite_min": 10.0, "limite_max": 90.0, "data_hora": "2026-11-30T19:06:00-03:00", "empresa": "São Paulo Tech School", "prioridade": "MODERADA" },
    // { "id_alerta": "1/3/são_paulo_tech_school/02-silver/MF-TECH-003/MF-TECH-003_2026-11-30_19-02.csv#1-CPU-19", "id": 3, "hostname": "MF-TECH-003", "componente": "CPU", "valor": 94.6, "limite_min": 0.0, "limite_max": 85.0, "data_hora": "2026-11-30T19:02:00-03:00", "empresa": "São Paulo Tech School", "prioridade": "ALTA" },
    // { "id_alerta": "1/5/são_paulo_tech_school/02-silver/MF-TECH-005/MF-TECH-005_2026-11-30_19-01.csv#2-RAM-20", "id": 5, "hostname": "MF-TECH-005", "componente": "RAM", "valor": 94.7, "limite_min": 10.0, "limite_max": 90.0, "data_hora": "2026-11-30T19:01:00-03:00", "empresa": "São Paulo Tech School", "prioridade": "MODERADA" },
    // { "id_alerta": "1/3/são_paulo_tech_school/02-silver/MF-TECH-003/MF-TECH-003_2026-11-30_18-56.csv#2-RAM-21", "id": 3, "hostname": "MF-TECH-003", "componente": "RAM", "valor": 93.4, "limite_min": 10.0, "limite_max": 90.0, "data_hora": "2026-11-30T18:56:00-03:00", "empresa": "São Paulo Tech School", "prioridade": "MODERADA" },
    // { "id_alerta": "1/1/são_paulo_tech_school/02-silver/Naleto/Naleto_2026-11-30_18-55.csv#2-RAM-22", "id": 1, "hostname": "Naleto", "componente": "RAM", "valor": 98.1, "limite_min": 10.0, "limite_max": 90.0, "data_hora": "2026-11-30T18:55:00-03:00", "empresa": "São Paulo Tech School", "prioridade": "ALTA" },
    // { "id_alerta": "1/4/são_paulo_tech_school/02-silver/MF-TECH-004/MF-TECH-004_2026-11-30_18-52.csv#3-DISCO-23", "id": 4, "hostname": "MF-TECH-004", "componente": "DISCO", "valor": 1.0, "limite_min": 5.0, "limite_max": 80.0, "data_hora": "2026-11-30T18:52:00-03:00", "empresa": "São Paulo Tech School", "prioridade": "MODERADA" },
    // { "id_alerta": "1/5/são_paulo_tech_school/02-silver/MF-TECH-005/MF-TECH-005_2026-11-30_18-49.csv#3-DISCO-24", "id": 5, "hostname": "MF-TECH-005", "componente": "DISCO", "valor": 93.2, "limite_min": 5.0, "limite_max": 80.0, "data_hora": "2026-11-30T18:49:00-03:00", "empresa": "São Paulo Tech School", "prioridade": "CRITICA" },
    // { "id_alerta": "1/4/são_paulo_tech_school/02-silver/MF-TECH-004/MF-TECH-004_2026-11-30_18-46.csv#4-SWAP-25", "id": 4, "hostname": "MF-TECH-004", "componente": "SWAP", "valor": 78.1, "limite_min": 0.0, "limite_max": 70.0, "data_hora": "2026-11-30T18:46:00-03:00", "empresa": "São Paulo Tech School", "prioridade": "ALTA" },
    // { "id_alerta": "1/2/são_paulo_tech_school/02-silver/MF-TECH-002/MF-TECH-002_2026-11-30_18-41.csv#3-DISCO-26", "id": 2, "hostname": "MF-TECH-002", "componente": "DISCO", "valor": 91.8, "limite_min": 5.0, "limite_max": 80.0, "data_hora": "2026-11-30T18:41:00-03:00", "empresa": "São Paulo Tech School", "prioridade": "CRITICA" },
    // { "id_alerta": "1/5/são_paulo_tech_school/02-silver/MF-TECH-005/MF-TECH-005_2026-11-30_18-39.csv#4-SWAP-27", "id": 5, "hostname": "MF-TECH-005", "componente": "SWAP", "valor": 76.7, "limite_min": 0.0, "limite_max": 70.0, "data_hora": "2026-11-30T18:39:00-03:00", "empresa": "São Paulo Tech School", "prioridade": "ALTA" },
    // { "id_alerta": "1/2/são_paulo_tech_school/02-silver/MF-TECH-002/MF-TECH-002_2026-11-30_18-37.csv#4-SWAP-28", "id": 2, "hostname": "MF-TECH-002", "componente": "SWAP", "valor": 92.7, "limite_min": 0.0, "limite_max": 70.0, "data_hora": "2026-11-30T18:37:00-03:00", "empresa": "São Paulo Tech School", "prioridade": "CRITICA" },
    // { "id_alerta": "1/1/são_paulo_tech_school/02-silver/Naleto/Naleto_2026-11-30_18-32.csv#2-RAM-29", "id": 1, "hostname": "Naleto", "componente": "RAM", "valor": 91.8, "limite_min": 10.0, "limite_max": 90.0, "data_hora": "2026-11-30T18:32:00-03:00", "empresa": "São Paulo Tech School", "prioridade": "MODERADA" },
    // { "id_alerta": "1/4/são_paulo_tech_school/02-silver/MF-TECH-004/MF-TECH-004_2026-11-30_18-30.csv#1-CPU-30", "id": 4, "hostname": "MF-TECH-004", "componente": "CPU", "valor": 90.8, "limite_min": 0.0, "limite_max": 85.0, "data_hora": "2026-11-30T18:30:00-03:00", "empresa": "São Paulo Tech School", "prioridade": "ALTA" },
    // { "id_alerta": "1/4/são_paulo_tech_school/02-silver/MF-TECH-004/MF-TECH-004_2026-11-30_18-26.csv#3-DISCO-31", "id": 4, "hostname": "MF-TECH-004", "componente": "DISCO", "valor": 97.2, "limite_min": 5.0, "limite_max": 80.0, "data_hora": "2026-11-30T18:26:00-03:00", "empresa": "São Paulo Tech School", "prioridade": "CRITICA" },
    // { "id_alerta": "1/1/são_paulo_tech_school/02-silver/Naleto/Naleto_2026-11-30_18-23.csv#1-CPU-32", "id": 1, "hostname": "Naleto", "componente": "CPU", "valor": 98.3, "limite_min": 0.0, "limite_max": 85.0, "data_hora": "2026-11-30T18:23:00-03:00", "empresa": "São Paulo Tech School", "prioridade": "CRITICA" },
    // { "id_alerta": "1/3/são_paulo_tech_school/02-silver/MF-TECH-003/MF-TECH-003_2026-11-30_18-22.csv#3-DISCO-33", "id": 3, "hostname": "MF-TECH-003", "componente": "DISCO", "valor": 86.0, "limite_min": 5.0, "limite_max": 80.0, "data_hora": "2026-11-30T18:22:00-03:00", "empresa": "São Paulo Tech School", "prioridade": "ALTA" },
    // { "id_alerta": "1/2/são_paulo_tech_school/02-silver/MF-TECH-002/MF-TECH-002_2026-11-30_18-19.csv#4-SWAP-34", "id": 2, "hostname": "MF-TECH-002", "componente": "SWAP", "valor": 98.6, "limite_min": 0.0, "limite_max": 70.0, "data_hora": "2026-11-30T18:19:00-03:00", "empresa": "São Paulo Tech School", "prioridade": "CRITICA" },
    // { "id_alerta": "1/3/são_paulo_tech_school/02-silver/MF-TECH-003/MF-TECH-003_2026-11-30_18-14.csv#2-RAM-35", "id": 3, "hostname": "MF-TECH-003", "componente": "RAM", "valor": 99.1, "limite_min": 10.0, "limite_max": 90.0, "data_hora": "2026-11-30T18:14:00-03:00", "empresa": "São Paulo Tech School", "prioridade": "ALTA" },
    // { "id_alerta": "1/3/são_paulo_tech_school/02-silver/MF-TECH-003/MF-TECH-003_2026-11-30_18-13.csv#2-RAM-36", "id": 3, "hostname": "MF-TECH-003", "componente": "RAM", "valor": 93.9, "limite_min": 10.0, "limite_max": 90.0, "data_hora": "2026-11-30T18:13:00-03:00", "empresa": "São Paulo Tech School", "prioridade": "MODERADA" },
    // { "id_alerta": "1/2/são_paulo_tech_school/02-silver/MF-TECH-002/MF-TECH-002_2026-11-30_18-08.csv#1-CPU-37", "id": 2, "hostname": "MF-TECH-002", "componente": "CPU", "valor": 90.0, "limite_min": 0.0, "limite_max": 85.0, "data_hora": "2026-11-30T18:08:00-03:00", "empresa": "São Paulo Tech School", "prioridade": "ALTA" },
    // { "id_alerta": "1/1/são_paulo_tech_school/02-silver/Naleto/Naleto_2026-11-30_18-06.csv#1-CPU-38", "id": 1, "hostname": "Naleto", "componente": "CPU", "valor": 98.2, "limite_min": 0.0, "limite_max": 85.0, "data_hora": "2026-11-30T18:06:00-03:00", "empresa": "São Paulo Tech School", "prioridade": "CRITICA" },
    // { "id_alerta": "1/3/são_paulo_tech_school/02-silver/MF-TECH-003/MF-TECH-003_2026-11-30_18-04.csv#2-RAM-39", "id": 3, "hostname": "MF-TECH-003", "componente": "RAM", "valor": 92.6, "limite_min": 10.0, "limite_max": 90.0, "data_hora": "2026-11-30T18:04:00-03:00", "empresa": "São Paulo Tech School", "prioridade": "MODERADA" },
    // { "id_alerta": "1/5/são_paulo_tech_school/02-silver/MF-TECH-005/MF-TECH-005_2026-11-30_18-01.csv#1-CPU-40", "id": 5, "hostname": "MF-TECH-005", "componente": "CPU", "valor": 96.0, "limite_min": 0.0, "limite_max": 85.0, "data_hora": "2026-11-30T18:01:00-03:00", "empresa": "São Paulo Tech School", "prioridade": "CRITICA" },
    // { "id_alerta": "1/1/são_paulo_tech_school/02-silver/Naleto/Naleto_2026-11-30_17-58.csv#2-RAM-41", "id": 1, "hostname": "Naleto", "componente": "RAM", "valor": 96.7, "limite_min": 10.0, "limite_max": 90.0, "data_hora": "2026-11-30T17:58:00-03:00", "empresa": "São Paulo Tech School", "prioridade": "ALTA" },
    // { "id_alerta": "1/5/são_paulo_tech_school/02-silver/MF-TECH-005/MF-TECH-005_2026-11-30_17-54.csv#2-RAM-42", "id": 5, "hostname": "MF-TECH-005", "componente": "RAM", "valor": 95.4, "limite_min": 10.0, "limite_max": 90.0, "data_hora": "2026-11-30T17:54:00-03:00", "empresa": "São Paulo Tech School", "prioridade": "ALTA" },
    // { "id_alerta": "1/5/são_paulo_tech_school/02-silver/MF-TECH-005/MF-TECH-005_2026-11-30_17-52.csv#4-SWAP-43", "id": 5, "hostname": "MF-TECH-005", "componente": "SWAP", "valor": 97.9, "limite_min": 0.0, "limite_max": 70.0, "data_hora": "2026-11-30T17:52:00-03:00", "empresa": "São Paulo Tech School", "prioridade": "CRITICA" },
    // { "id_alerta": "1/2/são_paulo_tech_school/02-silver/MF-TECH-002/MF-TECH-002_2026-11-30_17-48.csv#3-DISCO-44", "id": 2, "hostname": "MF-TECH-002", "componente": "DISCO", "valor": 4.9, "limite_min": 5.0, "limite_max": 80.0, "data_hora": "2026-11-30T17:48:00-03:00", "empresa": "São Paulo Tech School", "prioridade": "MODERADA" },
    // { "id_alerta": "1/3/são_paulo_tech_school/02-silver/MF-TECH-003/MF-TECH-003_2026-11-30_17-44.csv#4-SWAP-45", "id": 3, "hostname": "MF-TECH-003", "componente": "SWAP", "valor": 83.7, "limite_min": 0.0, "limite_max": 70.0, "data_hora": "2026-11-30T17:44:00-03:00", "empresa": "São Paulo Tech School", "prioridade": "CRITICA" },
    // { "id_alerta": "1/2/são_paulo_tech_school/02-silver/MF-TECH-002/MF-TECH-002_2026-11-30_17-43.csv#2-RAM-46", "id": 2, "hostname": "MF-TECH-002", "componente": "RAM", "valor": 93.5, "limite_min": 10.0, "limite_max": 90.0, "data_hora": "2026-11-30T17:43:00-03:00", "empresa": "São Paulo Tech School", "prioridade": "MODERADA" },
    // { "id_alerta": "1/5/são_paulo_tech_school/02-silver/MF-TECH-005/MF-TECH-005_2026-11-30_17-38.csv#2-RAM-47", "id": 5, "hostname": "MF-TECH-005", "componente": "RAM", "valor": 92.4, "limite_min": 10.0, "limite_max": 90.0, "data_hora": "2026-11-30T17:38:00-03:00", "empresa": "São Paulo Tech School", "prioridade": "MODERADA" },
    // { "id_alerta": "1/1/são_paulo_tech_school/02-silver/Naleto/Naleto_2026-11-30_17-37.csv#1-CPU-48", "id": 1, "hostname": "Naleto", "componente": "CPU", "valor": 86.2, "limite_min": 0.0, "limite_max": 85.0, "data_hora": "2026-11-30T17:37:00-03:00", "empresa": "São Paulo Tech School", "prioridade": "MODERADA" },
    // { "id_alerta": "1/1/são_paulo_tech_school/02-silver/Naleto/Naleto_2026-11-30_17-34.csv#3-DISCO-49", "id": 1, "hostname": "Naleto", "componente": "DISCO", "valor": 90.4, "limite_min": 5.0, "limite_max": 80.0, "data_hora": "2026-11-30T17:34:00-03:00", "empresa": "São Paulo Tech School", "prioridade": "CRITICA" },
    // { "id_alerta": "1/3/são_paulo_tech_school/02-silver/MF-TECH-003/MF-TECH-003_2026-11-30_17-31.csv#4-SWAP-50", "id": 3, "hostname": "MF-TECH-003", "componente": "SWAP", "valor": 86.3, "limite_min": 0.0, "limite_max": 70.0, "data_hora": "2026-11-30T17:31:00-03:00", "empresa": "São Paulo Tech School", "prioridade": "CRITICA" },
    // { "id_alerta": "1/5/são_paulo_tech_school/02-silver/MF-TECH-005/MF-TECH-005_2026-11-30_17-28.csv#4-SWAP-51", "id": 5, "hostname": "MF-TECH-005", "componente": "SWAP", "valor": 93.6, "limite_min": 0.0, "limite_max": 70.0, "data_hora": "2026-11-30T17:28:00-03:00", "empresa": "São Paulo Tech School", "prioridade": "CRITICA" }
];

const alertasCriticos = document.getElementById("kpi-ativos");
const mainframesAfetados = document.getElementById("kpi-mainframes");
const mainframeMaisCritico = document.getElementById("kpi-prioridade");
const alertaMaisAntigo = document.getElementById("kpi-antigo");
const avisoAlertas = document.getElementById('aviso-alertas');
const filtroMainframe = document.getElementById('filtro-mainframe');
let mainframesDaEmpresa = null;
let alertasDoMainframe = [];
let versaoFechamentos = 0;

const corCritica = '#dc3652';
const corAlta = '#f48235';
const corModerada = '#efbf48';

async function carregarAlertas() {
    if (!idEmpresa) throw new Error('Empresa não identificada na sessão.');

    const caminho = `/api/gold/empresa/${encodeURIComponent(idEmpresa)}/alertas.json`;
    const resposta = await fetch(caminho, { cache: 'no-store' });
    if (!resposta.ok) throw new Error('Falha ao carregar alertas (HTTP ' + resposta.status + ').');

    const dados = await resposta.json();
    if (!Array.isArray(dados?.alertas)) throw new Error('O JSON de alertas está em formato inválido.');

    return dados.alertas;
}

function atualizarUltimaAtualizacao() {
    const elemento = document.getElementById('data-atualizacao');
    let ultimoHorario = Date.now();

    // for (const alerta of DADOS_ALERTAS) {
    //     const horario = Date.parse(alerta.data_hora);
    //     if (Number.isFinite(horario) && (ultimoHorario === null || horario > ultimoHorario)) {
    //         ultimoHorario = horario;
    //     }
    // }

    // if (ultimoHorario === null) {
    //     elemento.textContent = '—';
    //     elemento.removeAttribute('datetime');
    //     return;
    // }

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
    const alertas = alertasDoMainframe;

    for (let i = 0; i < alertas.length; i++) {
        const alerta = alertas[i];

        if (alerta.prioridade == "CRITICA") {
            contador++;
        }
    }

    return contador;
}

function contarMainframesAfetados() {
    const alertas = alertasDoMainframe;
    const hostnames = [];

    for (const a of alertas) {
        if (!hostnames.includes(a.hostname)) {
            hostnames.push(a.hostname);
        }
    }

    return hostnames;
}

function contarPorPrioridade() {
    const alertas = alertasDoMainframe;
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
    const alertas = alertasDoMainframe;
    const agora = Date.now();
    for (const alerta of alertas) {
        alerta.duracao = calcularDuracaoEmMinutos(alerta, agora);
    }
}

function ordenarPorTempo() {
    tempoAlertas();
    const alertas = alertasDoMainframe.filter(alerta => Number.isFinite(alerta.duracao));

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
    const total = filtroMainframe.value ? 1 : mainframesDaEmpresa?.length;
    mainframesAfetados.innerText = total === undefined ? afetados : `${afetados} / ${total}`;
}

//======== GRÁFICO==================

function graficoPrioridade() {
    if (typeof Chart !== 'function') return;

    const mainframes = ordenarPrioridade().slice(0, 6);

    const canvas = document.getElementById('grafico-prioridade');
    Chart.getChart(canvas)?.destroy();
    new Chart(canvas, {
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
    const mainframes = ordenarPrioridade();
    const componentes = ['CPU', 'RAM', 'DISCO', 'SWAP'];
    const faixas = [
        { limite: 0, rotulo: '0 alertas', cor: '#f3f4f6' },
        { limite: 5, rotulo: '1–5 alertas', cor: '#2563EB' },
        { limite: 10, rotulo: '6–10 alertas', cor: '#1840b0' },
        { limite: Infinity, rotulo: '11+ alertas', cor: '#10134a' }
    ];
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

            for (const alerta of alertasDoMainframe) {
                if (alerta.hostname === hostname &&
                    alerta.componente === componentes[i]) {

                    quantidade++;
                }
            }

            quantidades.push(quantidade);
            valores.push([i, i + 1]);

            const faixa = faixas.find(faixa => quantidade <= faixa.limite);
            cores.push(faixa.cor);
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

    if (typeof Chart !== 'function') return;

    Chart.getChart(canvas)?.destroy();
    if (hostnames.length === 0) return;

    canvas.parentElement.style.height =
        (hostnames.length * 30 + 78) + 'px';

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
                    onClick: null,
                    labels: {
                        generateLabels: function () {
                            return faixas.map(faixa => ({
                                text: faixa.rotulo,
                                fillStyle: faixa.cor,
                                strokeStyle: faixa.limite === 0 ? '#aeb7c7' : faixa.cor,
                                lineWidth: 1
                            }));
                        }
                    }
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

                        if (quantidade > 0) {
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

    for (const alerta of alertasDoMainframe) {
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

    const canvas = document.getElementById('grafico-tempo');
    Chart.getChart(canvas)?.destroy();
    new Chart(canvas, {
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

let graficoHistorico = null;
let selecaoDiagnostico = 0;

const formatadorHistorico = new Intl.DateTimeFormat('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    timeStyle: 'short'
});
const formatadorDataDiagnostico = new Intl.DateTimeFormat('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    dateStyle: 'short'
});
const formatadorValorDiagnostico = new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 2
});

function identificarLimiteDoAlerta(alerta, valor) {
    const minimo = alerta.limite_min == null ? NaN : Number(alerta.limite_min);
    const maximo = alerta.limite_max == null ? NaN : Number(alerta.limite_max);

    if (Number.isFinite(minimo) && valor < minimo) {
        return { valor: minimo, rotulo: 'Limite mínimo', operador: '≥' };
    }
    if (Number.isFinite(maximo) && valor > maximo) {
        return { valor: maximo, rotulo: 'Limite máximo', operador: '≤' };
    }
    return null;
}

function preencherDetalhesDiagnostico(alerta, valor, limite, horario) {
    document.getElementById('diagnostico-valor').textContent = Number.isFinite(valor)
        ? `${formatadorValorDiagnostico.format(valor)}%` : '—';
    document.getElementById('diagnostico-limite').textContent = limite
        ? `${limite.operador} ${formatadorValorDiagnostico.format(limite.valor)}%` : '—';

    const deteccao = document.getElementById('diagnostico-deteccao');
    const tempoDecorrido = document.getElementById('diagnostico-duracao');
    const agora = Date.now();
    const duracao = calcularDuracaoEmMinutos(alerta, agora);
    if (duracao === null) {
        deteccao.removeAttribute('datetime');
        deteccao.textContent = '—';
        tempoDecorrido.textContent = '';
        return;
    }

    const data = formatadorDataDiagnostico.format(horario);
    const dia = data === formatadorDataDiagnostico.format(agora) ? 'Hoje' : data;
    const horas = Math.trunc(duracao / 60);
    const minutos = duracao % 60;
    deteccao.dateTime = alerta.data_hora;
    deteccao.textContent = `${dia}, ${formatadorHistorico.format(horario)}`;
    tempoDecorrido.textContent = horas ? `(há ${horas}h ${minutos}min)` : `(há ${minutos}min)`;
}

function selecionarMedicoesHistorico(historico, componente, horarioAlerta, valorAlerta) {
    if (!Array.isArray(historico?.colunas) || !Array.isArray(historico.amostras)) {
        throw new Error('O histórico de monitoramento no Gold está em formato inválido.');
    }
    const colunaHorario = historico.colunas.indexOf('horario');
    const colunaComponente = historico.colunas.indexOf(componente);
    if (colunaHorario === -1 || colunaComponente === -1) {
        throw new Error('O histórico do componente não está disponível no Gold.');
    }

    const anteriores = [];
    const posteriores = [];
    for (const amostra of historico.amostras) {
        if (!Array.isArray(amostra)) continue;
        const horario = Date.parse(amostra[colunaHorario]);
        const valor = amostra[colunaComponente];
        if (!Number.isFinite(horario) || !Number.isFinite(valor)) continue;

        const ponto = { x: horario, y: valor };
        if (horario < horarioAlerta) {
            anteriores.push(ponto);
        } else if (horario > horarioAlerta) {
            posteriores.push(ponto);
        }
    }

    anteriores.sort((a, b) => a.x - b.x);
    posteriores.sort((a, b) => a.x - b.x);
    const proximasAnteriores = anteriores.slice(-3);
    return {
        pontos: [...proximasAnteriores, { x: horarioAlerta, y: valorAlerta }, ...posteriores.slice(0, 20)],
        indiceAlerta: proximasAnteriores.length
    };
}

function desenharHistoricoAlerta(alerta, pontos, indiceAlerta, limite) {
    const corUtilizacao = '#1a1f71';

    let inicio = pontos[0].x;
    let fim = pontos[pontos.length - 1].x;

    if (inicio === fim) {
        const umMinuto = 60_000;
        inicio -= umMinuto;
        fim += umMinuto;
    }

    const series = [{
        label: `Utilização de ${alerta.componente}`,
        data: pontos,
        borderColor: corUtilizacao,
        pointBackgroundColor: item => item.dataIndex === indiceAlerta
            ? corCritica
            : corUtilizacao,
        pointRadius: item => item.dataIndex === indiceAlerta ? 6 : 2
    }];

    if (limite !== null) {
        series.push({
            label: limite.rotulo,
            data: [
                { x: inicio, y: limite.valor },
                { x: fim, y: limite.valor }
            ],
            borderColor: '#d74b41',
            borderDash: [5, 4],
            pointRadius: 0
        });
    }

    graficoHistorico = new Chart(document.getElementById('grafico-historico'), {
        type: 'line',
        data: { datasets: series },
        options: {
            maintainAspectRatio: false,
            animation: false,
            plugins: {
                tooltip: {
                    callbacks: {
                        title: itens => formatadorHistorico.format(itens[0].parsed.x)
                    }
                }
            },
            scales: {
                x: {
                    type: 'linear',
                    min: inicio,
                    max: fim,
                    offset: false,
                    title: { display: true, text: 'Horário de Brasília' },
                    ticks: {
                        maxTicksLimit: 5,
                        callback: horario => formatadorHistorico.format(horario)
                    }
                },
                y: {
                    min: limite === null ? 0 : limite.valor - 10,
                    max: 100,
                    ticks: { maxTicksLimit: 7 },
                    title: { display: true, text: 'Utilização (%)' }
                }
            }
        }
    });
}

async function exibirDiagnosticoAlerta(alerta) {
    const selecao = ++selecaoDiagnostico;
    const painel = document.getElementById('painel-historico');
    const aviso = document.getElementById('aviso-historico');
    const horario = Date.parse(alerta.data_hora);
    const valor = alerta.valor == null ? NaN : Number(alerta.valor);
    const limite = identificarLimiteDoAlerta(alerta, valor);

    document.getElementById('diagnostico').hidden = false;
    document.getElementById('diagnostico-componente').textContent = `${alerta.hostname} · ${alerta.componente}`;
    document.getElementById('diagnostico-gravidade').textContent = alerta.prioridade;
    preencherDetalhesDiagnostico(alerta, valor, limite, horario);
    painel.hidden = true;
    graficoHistorico?.destroy();
    graficoHistorico = null;
    aviso.textContent = 'Carregando medições…';

    try {
        if (!Number.isFinite(valor) || !Number.isFinite(horario)) {
            throw new Error('O alerta não tem horário ou valor válido.');
        }
        const historico = await api.get(
            `/gold/empresa/${encodeURIComponent(idEmpresa)}/${encodeURIComponent(alerta.hostname)}/monitoramento/historico.json`
        );
        if (selecao !== selecaoDiagnostico) return;

        const componente = alerta.componente.trim().toLowerCase();
        const { pontos, indiceAlerta } = selecionarMedicoesHistorico(historico, componente, horario, valor);
        if (typeof Chart !== 'function') throw new Error('O gráfico de histórico está indisponível.');

        painel.hidden = false;
        desenharHistoricoAlerta(alerta, pontos, indiceAlerta, limite);
        aviso.textContent = pontos.length === 1 ? 'O histórico tem apenas o ponto do alerta neste intervalo.' : '';
    } catch (erro) {
        if (selecao !== selecaoDiagnostico) return;
        painel.hidden = true;
        aviso.textContent = erro.message || 'Não foi possível carregar o histórico do alerta.';
    }
}

async function fecharAlertas(alerta, linha, botao) {
    botao.disabled = true;
    avisoAlertas.textContent = '';
    let idsFinalizados;

    try {
        const resposta = await api.post('/alerta/fechar', {
            idEmpresa: Number(idEmpresa), idAlerta: alerta.id_alerta, fecharGrupo: true
        });
        if (!Array.isArray(resposta?.idsFinalizados) || !resposta.idsFinalizados.includes(alerta.id_alerta)) {
            throw new Error('O servidor não confirmou o fechamento do grupo.');
        }
        idsFinalizados = new Set(resposta.idsFinalizados);
    } catch (erro) {
        avisoAlertas.textContent = erro.message || 'Não foi possível fechar o grupo de alertas.';
        botao.disabled = false;
        return;
    }

    versaoFechamentos++;
    limparDiagnostico();
    for (let i = DADOS_ALERTAS.length - 1; i >= 0; i--) {
        if (idsFinalizados.has(DADOS_ALERTAS[i].id_alerta)) DADOS_ALERTAS.splice(i, 1);
    }
    if (document.activeElement === botao) {
        linha.closest('.alertas-tabela-scroll')?.focus();
    }
    avisoAlertas.textContent = DADOS_ALERTAS.length ? 'Grupo de alertas fechado.' : 'Grupo fechado. Nenhum alerta aberto.';
    atualizarDashboard();
}

function preencherTabela(alertas) {
    const corpo = document.getElementById('corpo-alertas');
    corpo.replaceChildren();

    for (let i = alertas.length - 1; i >= 0; i--) {
        const alerta = alertas[i];
        const linha = corpo.insertRow();
        linha.tabIndex = 0;
        linha.addEventListener('click', evento => {
            if (!evento.target.closest('button')) exibirDiagnosticoAlerta(alerta);
        });
        linha.addEventListener('keydown', evento => {
            if (evento.target === linha && evento.key === 'Enter') exibirDiagnosticoAlerta(alerta);
        });
        const duracao = calcularDuracaoEmMinutos(alerta);

        const horas = Math.trunc(duracao / 60);
        const minutos = duracao % 60;

        linha.insertCell().textContent = alerta.hostname;
        linha.insertCell().textContent = alerta.componente;
        linha.insertCell().textContent = alerta.prioridade;
        linha.insertCell().textContent = `${alerta.valor}%`;
        linha.insertCell().textContent = `${alerta.limite_min}% a ${alerta.limite_max}%`;
        linha.insertCell().textContent = duracao === null ? '—' : `${horas}h${String(minutos).padStart(2, '0')}`;

        const acao = linha.insertCell();
        if (typeof alerta.id_alerta === 'string' && alerta.id_alerta.trim()) {
            const botao = document.createElement('button');
            botao.type = 'button';
            botao.className = 'fechar-alerta';
            botao.textContent = 'Fechar alerta';
            botao.setAttribute('aria-label', `Fechar grupo de alertas de ${alerta.componente} em ${alerta.hostname}`);
            botao.addEventListener('click', () => fecharAlertas(alerta, linha, botao));
            acao.appendChild(botao);
        }
    }
}

function preencherOpcoesMainframe(filtro, hostnames) {
    const selecionado = filtro.value;
    const opcoesAtuais = Array.from(filtro.options).slice(1);
    if (opcoesAtuais.length === hostnames.length &&
        opcoesAtuais.every((opcao, indice) => opcao.value === hostnames[indice])) return;

    filtro.options.length = 1;
    for (const hostname of hostnames) {
        filtro.add(new Option(hostname, hostname));
    }
    filtro.value = hostnames.includes(selecionado) ? selecionado : '';
}

function atualizarFiltroMainframe() {
    const hostnames = new Set(mainframesDaEmpresa ?? []);
    for (const alerta of DADOS_ALERTAS) {
        if (alerta.hostname) hostnames.add(alerta.hostname);
    }
    if (filtroMainframe.value) hostnames.add(filtroMainframe.value);

    const nomes = [...hostnames].sort((a, b) => a.localeCompare(b, 'pt-BR'));
    preencherOpcoesMainframe(filtroMainframe, nomes);
}

function filtrarPorMainframe(alertas, hostname) {
    return hostname ? alertas.filter(alerta => alerta.hostname === hostname) : alertas;
}

function atualizarTabela() {
    preencherTabela(alertasDoMainframe);

    const recorte = document.getElementById('recorte-tabela');
    recorte.hidden = alertasDoMainframe.length > 0 || !filtroMainframe.value;
    recorte.textContent = recorte.hidden ? '' : 'Nenhum alerta aberto para este mainframe.';
}

function limparDiagnostico() {
    selecaoDiagnostico++;
    graficoHistorico?.destroy();
    graficoHistorico = null;
    document.getElementById('painel-historico').hidden = true;
    document.getElementById('diagnostico').hidden = true;
}

function atualizarDashboard() {
    atualizarFiltroMainframe();
    alertasDoMainframe = filtrarPorMainframe(DADOS_ALERTAS, filtroMainframe.value);
    atualizarTabela();
    atualizarUltimaAtualizacao();
    graficoPrioridade();
    graficoDeDistribuicao();
    graficoTempo();
    preencherKpi();
}

function removerAlertasRepetidos(alertas) {
    const dezMinutos = 10 * 60 * 1000;
    const ultimoHorarioPorProblema = Object.create(null);
    const repetidos = [];

    const ordenados = alertas
        .map((alerta, indice) => ({
            alerta,
            indice,
            horario: Date.parse(alerta.data_hora)
        }))
        .filter(item => Number.isFinite(item.horario))
        .sort((a, b) => a.horario - b.horario);

    for (const { alerta, indice, horario } of ordenados) {
        const abaixoDoMinimo = Number(alerta.valor) < Number(alerta.limite_min);
        const chave = JSON.stringify([
            alerta.empresa,
            alerta.hostname,
            alerta.componente,
            abaixoDoMinimo
        ]);

        const ultimoHorario = ultimoHorarioPorProblema[chave];

        if (ultimoHorario !== undefined && horario - ultimoHorario < dezMinutos) {
            repetidos[indice] = true;
        } else {
            ultimoHorarioPorProblema[chave] = horario;
        }
    }

    return alertas.filter((_, indice) => !repetidos[indice]);
}

async function carregarMainframesEmpresa() {
    if (!idEmpresa) return;
    try {
        const mainframes = await api.get(`/mainframe/empresa/${encodeURIComponent(idEmpresa)}/hostnames`);
        if (!Array.isArray(mainframes)) throw new Error('Lista de mainframes inválida.');
        mainframesDaEmpresa = mainframes;
        atualizarFiltroMainframe();
        preencherKpi();
    } catch (erro) {
        console.error('Erro ao carregar os mainframes da empresa:', erro);
    }
}

async function atualizarAlertasAutomaticamente() {
    const versaoDaConsulta = versaoFechamentos;
    try {
        const alertas = await carregarAlertas();
        if (versaoDaConsulta !== versaoFechamentos) return;

        const alertasFiltrados = removerAlertasRepetidos(alertas);
        DADOS_ALERTAS.length = 0;
        for (const alerta of alertasFiltrados) {
            DADOS_ALERTAS.push(alerta);
        }

        atualizarDashboard();
        avisoAlertas.textContent = DADOS_ALERTAS.length ? '' : 'Nenhum alerta aberto.';
    } catch (erro) {
        if (versaoDaConsulta !== versaoFechamentos) return;
        avisoAlertas.textContent = erro.message || 'Não foi possível carregar os alertas.';
        console.error('Erro ao atualizar os alertas:', erro);
    } finally {
        setTimeout(atualizarAlertasAutomaticamente, 30_000);
    }
}

filtroMainframe.addEventListener('change', () => {
    limparDiagnostico();
    atualizarDashboard();
});
atualizarAlertasAutomaticamente();
carregarMainframesEmpresa();
