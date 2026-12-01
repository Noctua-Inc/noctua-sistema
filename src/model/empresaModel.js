import pool from '../database/config.js';

export class EmpresaModel {
    static async buscarDominio(dominio) {
        const [resultado] = await pool.query(
            'SELECT id_empresa FROM empresa WHERE dominio = ?',
            [dominio]
        );

        return resultado[0];
    }
}

export default EmpresaModel;
