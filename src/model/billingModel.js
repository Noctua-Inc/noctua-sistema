import pool from '../database/config.js';

async function buscarEmpresa(idEmpresa) {
    const [empresas] = await pool.execute(
        'SELECT razao_social FROM empresa WHERE id_empresa = ?',
        [idEmpresa]
    );
    return empresas[0];
}

async function contarEmpresasAtivas() {
    const [resultado] = await pool.execute(
        "SELECT COUNT(DISTINCT fk_empresa) AS total FROM mainframe WHERE status = 'ativo'"
    );
    return Number(resultado[0].total);
}

export default {buscarEmpresa, contarEmpresasAtivas};
