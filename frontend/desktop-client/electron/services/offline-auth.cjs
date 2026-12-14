const {
    scryptSync,
    timingSafeEqual
} = require('node:crypto');

const {
    obterBanco
} = require('../database/connection.cjs');

const {
    DEVICE_ID
} = require('./config.cjs');

function verificarSenha(senha, armazenado) {

    if (
        typeof senha !== 'string' ||
        senha.length > 256 ||
        typeof armazenado !== 'string'
    ) {
        return false;
    }

    const [salt, hash] = armazenado.split(':');

    if (
        !/^[a-f0-9]{32}$/i.test(salt || '') ||
        !/^[a-f0-9]{128}$/i.test(hash || '')
    ) {
        return false;
    }

    const calculado = scryptSync(
        senha,
        salt,
        64
    );

    const esperado = Buffer.from(hash, 'hex');

    return timingSafeEqual(calculado, esperado);
}

function autenticarOffline(dados) {

    const db = obterBanco();

    const profissional = db.prepare(`
        SELECT
            a.*,
            d.identificador AS dispositivo_identificador,
            d.nome AS dispositivo_nome
        FROM local_auth a
        INNER JOIN local_device d
            ON d.id = a.dispositivo_id
        WHERE a.tipo_registro = ?
          AND a.numero_registro = ?
          AND a.uf = ?
          AND a.ativo = 1
          AND d.ativo = 1
          AND d.identificador = ?
          AND a.perfil = 'SOCORRISTA'
    `).get(
        dados.tipo_registro,
        dados.numero_registro,
        dados.uf || '',
        DEVICE_ID
    );

    if (!profissional) {

        throw new Error(
            'Credenciais locais indisponiveis'
        );
    }

    const agora = Date.now();

    const expiracao = Date.parse(
        profissional.autorizacao_expira_em
    );

    if (
        !Number.isFinite(expiracao) ||
        expiracao <= agora
    ) {

        throw new Error(
            'Autorizacao offline expirada. Entre online.'
        );
    }

    if (
        profissional.bloqueado_ate &&
        Date.parse(profissional.bloqueado_ate) > agora
    ) {

        throw new Error(
            'Login temporariamente bloqueado'
        );
    }

    if (!verificarSenha(
        dados.senha,
        profissional.senha_hash
    )) {

        const tentativasAnteriores =
            profissional.bloqueado_ate
                ? 0
                : profissional.tentativas_falhas;

        const tentativas = tentativasAnteriores + 1;

        const bloqueio = tentativas >= 5
            ? new Date(
                agora + 15 * 60 * 1000
            ).toISOString()
            : null;

        db.prepare(`
            UPDATE local_auth
            SET
                tentativas_falhas = ?,
                bloqueado_ate = ?,
                atualizado_em = ?
            WHERE profissional_id = ?
        `).run(
            tentativas,
            bloqueio,
            new Date().toISOString(),
            profissional.profissional_id
        );

        throw new Error('Credenciais invalidas');
    }

    const dataLogin = new Date().toISOString();

    db.prepare(`
        UPDATE local_auth
        SET
            ultimo_login_offline = ?,
            tentativas_falhas = 0,
            bloqueado_ate = NULL,
            atualizado_em = ?
        WHERE profissional_id = ?
    `).run(
        dataLogin,
        dataLogin,
        profissional.profissional_id
    );

    return {

        access_token: null,

        refresh_token: null,

        modo: 'OFFLINE',

        autorizacao_expira_em:
            profissional.autorizacao_expira_em,

        profissional: {

            id: profissional.profissional_id,

            nome: profissional.nome,

            perfil: profissional.perfil
        },

        dispositivo: {

            id: profissional.dispositivo_id,

            identificador:
                profissional.dispositivo_identificador,

            nome: profissional.dispositivo_nome
        }
    };
}

module.exports = {
    autenticarOffline
};
