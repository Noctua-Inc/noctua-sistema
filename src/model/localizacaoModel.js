import pool from '../database/config.js';

export class LocalizacaoModel {
    static async listar() {
        const [rows] = await pool.query('SELECT * FROM localizacao ORDER BY nome');
        return rows;
    }

    static async buscarPorId(id) {
        const [rows] = await pool.execute(
            'SELECT * FROM localizacao WHERE id_localizacao = ?',
            [id]
        );
        return rows[0] || null;
    }

    static async criar({ nome, estado, cidade, cep }) {
        const [result] = await pool.execute(
            'INSERT INTO localizacao (nome, estado, cidade, cep) VALUES (?, ?, ?, ?)',
            [nome, estado, cidade, cep]
        );
        return result.insertId;
    }

    static async atualizar(id, { nome, estado, cidade, cep }) {
        const [result] = await pool.execute(
            'UPDATE localizacao SET nome = ?, estado = ?, cidade = ?, cep = ? WHERE id_localizacao = ?',
            [nome, estado, cidade, cep, id]
        );
        return result.affectedRows;
    }

    static async remover(id) {
        const [result] = await pool.execute(
            'DELETE FROM localizacao WHERE id_localizacao = ?',
            [id]
        );
        return result.affectedRows;
    }
}

export default LocalizacaoModel;
