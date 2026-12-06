import pool from '../database/config.js';

export async function buscarEmpresa(idEmpresa) {
    const [empresas] = await pool.execute(
        'SELECT razao_social FROM empresa WHERE id_empresa = ?',
        [idEmpresa]
    );
    return empresas[0];
}

export async function registrarFechamentos(idEmpresa, idsAlertas) {
    const valores = idsAlertas.map(() => '(?, ?)').join(', ');
    const parametros = [];
    for (const idAlerta of idsAlertas) {
        parametros.push(idEmpresa, idAlerta);
    }

    await pool.execute(
        `INSERT INTO alerta_finalizado (id_empresa, id_alerta)
         VALUES ${valores}
         ON DUPLICATE KEY UPDATE id_alerta = alerta_finalizado.id_alerta`,
        parametros
    );
}

export async function listarIdsFinalizados(idEmpresa) {
    const [alertas] = await pool.execute(
        'SELECT id_alerta FROM alerta_finalizado WHERE id_empresa = ?',
        [idEmpresa]
    );
    return alertas.map(alerta => alerta.id_alerta);
}
