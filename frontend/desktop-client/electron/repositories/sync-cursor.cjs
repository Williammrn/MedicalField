function preparar(db) {

    db.exec(`
        CREATE TABLE IF NOT EXISTS sync_pull_cursors (

            profissional_id TEXT NOT NULL,

            dispositivo_id TEXT NOT NULL,

            servico TEXT NOT NULL
                CHECK (servico IN ('PEOPLE', 'MEDICAL')),

            cursor TEXT NOT NULL DEFAULT '0',

            atualizado_em TEXT NOT NULL,

            PRIMARY KEY (
                profissional_id,
                dispositivo_id,
                servico
            )
        )
    `);

}

function validarCursor(cursor) {

    const valor = String(cursor);

    if (!/^[0-9]+$/.test(valor)) {

        throw new Error('Cursor invalido');

    }

    return valor;
}

function buscar(
    db,
    profissionalId,
    dispositivoId,
    servico
) {

    const registro = db.prepare(`
        SELECT cursor
        FROM sync_pull_cursors
        WHERE profissional_id = ?
        AND dispositivo_id = ?
        AND servico = ?
    `).get(
        profissionalId,
        dispositivoId,
        servico
    );

    return registro?.cursor || '0';

}

function salvar(
    db,
    profissionalId,
    dispositivoId,
    servico,
    cursor
) {

    const novoCursor = validarCursor(cursor);

    const anterior = buscar(
        db,
        profissionalId,
        dispositivoId,
        servico
    );

    if (BigInt(novoCursor) < BigInt(anterior)) {

        throw new Error('Cursor anterior ao atual');

    }

    db.prepare(`
        INSERT INTO sync_pull_cursors (
            profissional_id,
            dispositivo_id,
            servico,
            cursor,
            atualizado_em
        )
        VALUES (?, ?, ?, ?, ?)

        ON CONFLICT (
            profissional_id,
            dispositivo_id,
            servico
        )

        DO UPDATE SET

            cursor = excluded.cursor,

            atualizado_em = excluded.atualizado_em

    `).run(
        profissionalId,
        dispositivoId,
        servico,
        novoCursor,
        new Date().toISOString()
    );

}

module.exports = {

    preparar,
    buscar,
    salvar,
    validarCursor

};
