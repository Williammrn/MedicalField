const cursores = require(
    '../repositories/sync-cursor.cjs'
);

function aplicarLote({

    db,
    profissionalId,
    dispositivoId,
    servico,
    eventos,
    cursor,
    aplicarEvento

}) {

    if (!Array.isArray(eventos)) {

        throw new Error('Eventos invalidos');

    }

    cursores.validarCursor(cursor);

    cursores.preparar(db);

    db.exec('BEGIN IMMEDIATE');

    try {

        for (const evento of eventos) {

            const resultado = aplicarEvento(
                db,
                evento
            );

            if (resultado !== true) {

                throw new Error(
                    'Evento nao aplicado'
                );

            }

        }

        cursores.salvar(
            db,
            profissionalId,
            dispositivoId,
            servico,
            cursor
        );

        db.exec('COMMIT');

        return {

            sucesso: true,

            processados: eventos.length,

            cursor: String(cursor)

        };

    } catch (erro) {

        db.exec('ROLLBACK');

        throw erro;

    }

}

module.exports = {

    aplicarLote

};
