import pool from '../database/config.js';

export class ParametroModel {
  static COMPONENTES = {
    CPU: 1,
    RAM: 2,
    SWAP: 3,
    DISCO: 4,
    REDE: 5,
  };

  static valorOuNull(valor) {
    if (valor === undefined || valor === null || valor === '') return null;
    return valor;
  }

  static montarDadosComponente(tipo, dados = {}) {
    const base = {
      cpu_pct_min: null,
      cpu_pct_max: null,
      freq_min: null,
      freq_max: null,
      ram_pct_min: null,
      ram_pct_max: null,
      gb_min: null,
      gb_max: null,
      swap_pct_min: null,
      swap_pct_max: null,
      disco_pct_min: null,
      disco_pct_max: null,
      pb_min: null,
      pb_max: null,
      req_min: null,
      req_max: null,
      tb_min: null,
      tb_max: null,
      pkt_min: null,
      pkt_max: null,
      tw_min: null,
      tw_max: null,
    };

    if (tipo === 'CPU') {
      base.cpu_pct_min = ParametroModel.valorOuNull(dados.pct_min);
      base.cpu_pct_max = ParametroModel.valorOuNull(dados.pct_max);
      base.freq_min = ParametroModel.valorOuNull(dados.freq_min);
      base.freq_max = ParametroModel.valorOuNull(dados.freq_max);
    } else if (tipo === 'RAM') {
      base.ram_pct_min = ParametroModel.valorOuNull(dados.pct_min);
      base.ram_pct_max = ParametroModel.valorOuNull(dados.pct_max);
      base.gb_min = ParametroModel.valorOuNull(dados.gb_min);
      base.gb_max = ParametroModel.valorOuNull(dados.gb_max);
    } else if (tipo === 'SWAP') {
      base.swap_pct_min = ParametroModel.valorOuNull(dados.pct_min);
      base.swap_pct_max = ParametroModel.valorOuNull(dados.pct_max);
    } else if (tipo === 'DISCO') {
      base.disco_pct_min = ParametroModel.valorOuNull(dados.pct_min);
      base.disco_pct_max = ParametroModel.valorOuNull(dados.pct_max);
      base.pb_min = ParametroModel.valorOuNull(dados.pb_min);
      base.pb_max = ParametroModel.valorOuNull(dados.pb_max);
      base.req_min = ParametroModel.valorOuNull(dados.req_min);
      base.req_max = ParametroModel.valorOuNull(dados.req_max);
    } else if (tipo === 'REDE') {
      base.tb_min = ParametroModel.valorOuNull(dados.tb_min);
      base.tb_max = ParametroModel.valorOuNull(dados.tb_max);
      base.pkt_min = ParametroModel.valorOuNull(dados.pkt_min);
      base.pkt_max = ParametroModel.valorOuNull(dados.pkt_max);
      base.tw_min = ParametroModel.valorOuNull(dados.tw_min);
      base.tw_max = ParametroModel.valorOuNull(dados.tw_max);
    }

    return base;
  }

  static async listar(id_mainframe) {
    const [rows] = await pool.execute(`
      SELECT p.*, c.tipo
      FROM parametro p
      JOIN componente c ON c.id_componente = p.id_componente
      ${id_mainframe ? 'WHERE p.id_mainframe = ?' : ''}
      ORDER BY p.id_mainframe, p.id_componente
    `, id_mainframe ? [id_mainframe] : []);
    return rows;
  }

  static async buscarPorId(id_mainframe, id_componente) {
    const [rows] = await pool.execute(
      `SELECT p.*, c.tipo
       FROM parametro p
       JOIN componente c ON c.id_componente = p.id_componente
       WHERE p.id_mainframe = ? AND p.id_componente = ?`,
      [id_mainframe, id_componente]
    );
    return rows[0] || null;
  }

  static async criar({ id_mainframe, id_componente, ...dados }) {
    const tipo = Object.keys(ParametroModel.COMPONENTES).find((chave) => ParametroModel.COMPONENTES[chave] === Number(id_componente));
    const valores = ParametroModel.montarDadosComponente(tipo, dados);
    const [result] = await pool.execute(
      `INSERT INTO parametro (
        id_mainframe, id_componente,
        cpu_pct_min, cpu_pct_max, freq_min, freq_max,
        ram_pct_min, ram_pct_max, gb_min, gb_max,
        swap_pct_min, swap_pct_max,
        disco_pct_min, disco_pct_max, pb_min, pb_max, req_min, req_max,
        tb_min, tb_max, pkt_min, pkt_max, tw_min, tw_max
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id_mainframe,
        id_componente,
        valores.cpu_pct_min, valores.cpu_pct_max, valores.freq_min, valores.freq_max,
        valores.ram_pct_min, valores.ram_pct_max, valores.gb_min, valores.gb_max,
        valores.swap_pct_min, valores.swap_pct_max,
        valores.disco_pct_min, valores.disco_pct_max, valores.pb_min, valores.pb_max, valores.req_min, valores.req_max,
        valores.tb_min, valores.tb_max, valores.pkt_min, valores.pkt_max, valores.tw_min, valores.tw_max,
      ]
    );
    return result.affectedRows;
  }

  static async atualizar({ id_mainframe, id_componente, ...dados }) {
    const tipo = Object.keys(ParametroModel.COMPONENTES).find((chave) => ParametroModel.COMPONENTES[chave] === Number(id_componente));
    const valores = ParametroModel.montarDadosComponente(tipo, dados);
    const [result] = await pool.execute(
      `UPDATE parametro SET
        cpu_pct_min = ?, cpu_pct_max = ?, freq_min = ?, freq_max = ?,
        ram_pct_min = ?, ram_pct_max = ?, gb_min = ?, gb_max = ?,
        swap_pct_min = ?, swap_pct_max = ?,
        disco_pct_min = ?, disco_pct_max = ?, pb_min = ?, pb_max = ?, req_min = ?, req_max = ?,
        tb_min = ?, tb_max = ?, pkt_min = ?, pkt_max = ?, tw_min = ?, tw_max = ?
       WHERE id_mainframe = ? AND id_componente = ?`,
      [
        valores.cpu_pct_min, valores.cpu_pct_max, valores.freq_min, valores.freq_max,
        valores.ram_pct_min, valores.ram_pct_max, valores.gb_min, valores.gb_max,
        valores.swap_pct_min, valores.swap_pct_max,
        valores.disco_pct_min, valores.disco_pct_max, valores.pb_min, valores.pb_max, valores.req_min, valores.req_max,
        valores.tb_min, valores.tb_max, valores.pkt_min, valores.pkt_max, valores.tw_min, valores.tw_max,
        id_mainframe,
        id_componente,
      ]
    );
    return result.affectedRows;
  }

  static async remover(id_mainframe, id_componente) {
    const [result] = await pool.execute(
      'DELETE FROM parametro WHERE id_mainframe = ? AND id_componente = ?',
      [id_mainframe, id_componente]
    );
    return result.affectedRows;
  }

  static async removerPorMainframe(id_mainframe) {
    const [result] = await pool.execute(
      'DELETE FROM parametro WHERE id_mainframe = ?',
      [id_mainframe]
    );
    return result.affectedRows;
  }

  static async removerPorMainframeComConexao(conn, id_mainframe) {
    await conn.execute('DELETE FROM parametro WHERE id_mainframe = ?', [id_mainframe]);
  }

  static async criarComConexao(conn, id_mainframe, id_componente, dados = {}) {
    const tipo = Object.keys(ParametroModel.COMPONENTES).find((chave) => ParametroModel.COMPONENTES[chave] === Number(id_componente));
    const valores = ParametroModel.montarDadosComponente(tipo, dados);

    await conn.execute(
      `INSERT INTO parametro (
        id_mainframe, id_componente,
        cpu_pct_min, cpu_pct_max, freq_min, freq_max,
        ram_pct_min, ram_pct_max, gb_min, gb_max,
        swap_pct_min, swap_pct_max,
        disco_pct_min, disco_pct_max, pb_min, pb_max, req_min, req_max,
        tb_min, tb_max, pkt_min, pkt_max, tw_min, tw_max
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id_mainframe,
        id_componente,
        valores.cpu_pct_min, valores.cpu_pct_max, valores.freq_min, valores.freq_max,
        valores.ram_pct_min, valores.ram_pct_max, valores.gb_min, valores.gb_max,
        valores.swap_pct_min, valores.swap_pct_max,
        valores.disco_pct_min, valores.disco_pct_max, valores.pb_min, valores.pb_max, valores.req_min, valores.req_max,
        valores.tb_min, valores.tb_max, valores.pkt_min, valores.pkt_max, valores.tw_min, valores.tw_max,
      ]
    );
  }
}

export default ParametroModel;
