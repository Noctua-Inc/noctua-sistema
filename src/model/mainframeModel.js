import pool from '../database/config.js';
import ParametroModel from './parametroModel.js';

export class MainframeModel {
  static async listar(idEmpresa) {
    const [rows] = await pool.query(`
      SELECT
          m.*,
          e.razao_social AS nome_empresa,
          l.nome AS localizacao_nome,
          l.estado,
          l.cidade,
          l.cep,
          comp.componentes
      FROM mainframe m
      JOIN empresa e ON e.id_empresa = m.fk_empresa
      LEFT JOIN localizacao l
          ON l.id_localizacao = m.fk_localizacao
      LEFT JOIN (
          SELECT 
              p.id_mainframe,
              GROUP_CONCAT(
                  DISTINCT c.tipo
                  ORDER BY c.tipo
                  SEPARATOR ', '
              ) AS componentes
          FROM parametro p
          INNER JOIN componente c ON c.id_componente = p.id_componente
          GROUP BY p.id_mainframe
      ) comp ON comp.id_mainframe = m.id_mainframe
      WHERE m.fk_empresa = ?
      ORDER BY m.hostname;	
    `, [idEmpresa]);
    return rows;
  }

  static async listarHostnames(idEmpresa) {
    const [mainframes] = await pool.execute(
      'SELECT hostname FROM mainframe WHERE fk_empresa = ? ORDER BY hostname',
      [idEmpresa]
    );

    return mainframes.map(mainframe => mainframe.hostname);
  }

  static async listaPorIdMainframeId(idEmpresa, idMainFrame) {
    const [rows] = await pool.execute(
      `
      SELECT
          m.hostname,
          comp.componentes
      FROM mainframe m
      LEFT JOIN localizacao l
          ON l.id_localizacao = m.fk_localizacao
      LEFT JOIN (
          SELECT 
              p.id_mainframe,
              GROUP_CONCAT(
                  DISTINCT c.tipo
                  ORDER BY c.tipo
                  SEPARATOR ', '
              ) AS componentes
          FROM parametro p
          INNER JOIN componente c ON c.id_componente = p.id_componente
          GROUP BY p.id_mainframe
      ) comp ON comp.id_mainframe = m.id_mainframe
      WHERE m.fk_empresa = ? AND m.id_mainframe = ?
      ORDER BY m.hostname;	
      `,
      [idEmpresa, idMainFrame]
    );

    return rows;
  }

  static async buscarPorId(id) {
    const [rows] = await pool.execute(
      'SELECT * FROM mainframe WHERE id_mainframe = ?',
      [id]
    );
    return rows[0] || null;
  }

  static async salvarParametros(conn, id_mainframe, parametros = {}) {
    for (const [tipo, dadosComponente] of Object.entries(parametros)) {
      const id_componente = ParametroModel.COMPONENTES[tipo];
      if (!id_componente) continue;

      await ParametroModel.criarComConexao(conn, id_mainframe, id_componente, dadosComponente);
    }
  }

  static async criar(dados) {
    const {
      hostname, numero_serie, status,
      sis_operacional, versao_so, fk_empresa, fk_localizacao,
      parametros = {},
    } = dados;

    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      const [result] = await conn.execute(
        `INSERT INTO mainframe
          (hostname, numero_serie, status, sis_operacional, versao_so, fk_empresa, fk_localizacao)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [hostname, numero_serie, status, sis_operacional, versao_so, fk_empresa, fk_localizacao]
      );

      const id_mainframe = result.insertId;

      await MainframeModel.salvarParametros(conn, id_mainframe, parametros);

      await conn.commit();
      return id_mainframe;
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  }

  static async atualizar(id, dados) {
    const {
      hostname, numero_serie, status,
      sis_operacional, versao_so, fk_empresa, fk_localizacao,
      parametros,
    } = dados;

    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      const [result] = await conn.execute(
        `UPDATE mainframe SET
          hostname = ?, numero_serie = ?, status = ?,
          sis_operacional = ?, versao_so = ?, fk_empresa = ?, fk_localizacao = ?
         WHERE id_mainframe = ?`,
        [hostname, numero_serie, status, sis_operacional, versao_so, fk_empresa, fk_localizacao, id]
      );

      if (result.affectedRows === 0) {
        await conn.rollback();
        return 0;
      }

      if (parametros) {
        await ParametroModel.removerPorMainframeComConexao(conn, id);
        await MainframeModel.salvarParametros(conn, id, parametros);
      }

      await conn.commit();
      return result.affectedRows;
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  }

  static async remover(id) {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      await ParametroModel.removerPorMainframeComConexao(conn, id);
      const [result] = await conn.execute('DELETE FROM mainframe WHERE id_mainframe = ?', [id]);

      if (result.affectedRows === 0) {
        await conn.rollback();
        return 0;
      }

      await conn.commit();
      return result.affectedRows;
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  }
}

export default MainframeModel;
