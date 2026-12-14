const {
    randomBytes,
    scryptSync
} = require('node:crypto');

const {
    executarTransacao
} = require('../database/transaction.cjs');

function gerarHash(senha) {

    const salt = randomBytes(16).toString('hex');

    const hash = scryptSync(
        senha,
        salt,
        64
    ).toString('hex');

    return `${salt}:${hash}`;
}

function registrarLoginLocal(resultado, dados) {

    const profissional = resultado.profissional;
    const dispositivo = resultado.dispositivo;

    if (profissional.perfil !== 'SOCORRISTA') {
        return;
    }

    if (!dispositivo?.id) {

        throw new Error('Dispositivo nao registrado');
    }

    const agora = new Date().toISOString();

    const expiracao = new Date(
        Date.now() + 72 * 60 * 60 * 1000
    ).toISOString();

    const senhaHash = gerarHash(dados.senha);

    executarTransacao(db => {

        db.prepare(`
            INSERT INTO local_device (
                id,
                identificador,
                nome,
                ativo,
                registrado_em,
                ultimo_acesso_online
            )
            VALUES (?, ?, ?, 1, ?, ?)

            ON CONFLICT(id) DO UPDATE SET
                nome = excluded.nome,
                ativo = 1,
                ultimo_acesso_online =
                    excluded.ultimo_acesso_online
        `).run(
            dispositivo.id,
            dispositivo.identificador,
            dispositivo.nome,
            agora,
            agora
        );

        db.prepare(`
            INSERT INTO local_auth (
                profissional_id,
                dispositivo_id,
                nome,
                tipo_registro,
                numero_registro,
                uf,
                perfil,
                senha_hash,
                ativo,
                ultimo_login_online,
                autorizacao_expira_em,
                tentativas_falhas,
                criado_em,
                atualizado_em
            )
            VALUES (
                ?, ?, ?, ?, ?, ?, ?, ?,
                1, ?, ?, 0, ?, ?
            )

            ON CONFLICT(profissional_id) DO UPDATE SET
                dispositivo_id = excluded.dispositivo_id,
                nome = excluded.nome,
                tipo_registro = excluded.tipo_registro,
                numero_registro = excluded.numero_registro,
                uf = excluded.uf,
                perfil = excluded.perfil,
                senha_hash = excluded.senha_hash,
                ativo = 1,
                ultimo_login_online =
                    excluded.ultimo_login_online,
                autorizacao_expira_em =
                    excluded.autorizacao_expira_em,
                tentativas_falhas = 0,
                bloqueado_ate = NULL,
                atualizado_em = excluded.atualizado_em
        `).run(
            profissional.id,
            dispositivo.id,
            profissional.nome,
            dados.tipo_registro,
            dados.numero_registro,
            dados.uf || '',
            profissional.perfil,
            senhaHash,
            agora,
            expiracao,
            agora,
            agora
        );
    });
}

module.exports = {
    registrarLoginLocal
};
