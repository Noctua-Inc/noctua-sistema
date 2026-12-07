import goldModel from '../model/goldModel.js';
import goldService from '../service/goldService.js';
import correlacaoModel from '../model/correlacaoModel.js';
import correlacaoService from '../service/correlacaoService.js';

async function dashboard(req, res) {
  res.set('Cache-Control', 'no-store');

  try {
    const sessao = req.session && req.session.usuario;
    const idEmpresa = Number((sessao && sessao.fk_empresa) || req.query.idEmpresa);
    if (!Number.isInteger(idEmpresa) || idEmpresa <= 0) {
      return res.status(400).json({ erro: 'Empresa não identificada.' });
    }

    const periodo = Number(req.query.periodo || 24);
    const config = correlacaoService.obterPeriodo(periodo);
    if (!config) return res.status(400).json({ erro: 'Período inválido. Use 24, 7 ou 30.' });

    if (!process.env.NOME_BUCKET) {
      return res.status(503).json({ erro: 'Configure NOME_BUCKET no servidor para acessar o Gold.' });
    }

    const empresa = await goldModel.buscarEmpresa(idEmpresa);
    if (!empresa) {
      return res.status(404).json({ erro: 'Empresa não encontrada.' });
    }

    const idMainframe = Number(req.query.mainframe) || null;
    const mainframes = await correlacaoModel.buscarMainframes(idEmpresa);
    const selecionados = idMainframe
      ? mainframes.filter((mainframe) => mainframe.idMainframe === idMainframe)
      : mainframes;
    const hostnames = selecionados.map((mainframe) => mainframe.hostname);
    const prefixo = goldService.prefixoEmpresa(empresa.razao_social);

    const [atual, baseline] = await Promise.all([
      correlacaoModel.buscarSerie({
        prefixo,
        hostnames,
        deHoras: config.horas,
        ateHoras: 0,
        agrupamento: config.agrupamento,
      }),
      correlacaoModel.buscarSerie({
        prefixo,
        hostnames,
        deHoras: config.horas + config.baselineHoras,
        ateHoras: config.horas,
        agrupamento: config.agrupamento,
      }),
    ]);

    const listaMainframes = mainframes.map(({ idMainframe: id, hostname }) => ({ idMainframe: id, hostname }));

    return res.json(
      correlacaoService.montarDashboard({
        periodo,
        mainframes: listaMainframes,
        atual,
        baseline,
      })
    );
  } catch (erro) {
    console.error('Erro na dashboard de correlação:', erro);

    if (['AccessDenied', 'ExpiredToken', 'CredentialsProviderError', 'NoSuchBucket'].includes(erro.name)) {
      return res.status(502).json({
        erro: 'Não foi possível acessar o Gold. Verifique as credenciais AWS e o NOME_BUCKET.',
      });
    }

    return res.status(500).json({ erro: 'Não foi possível carregar a dashboard.' });
  }
}

export default { dashboard };
