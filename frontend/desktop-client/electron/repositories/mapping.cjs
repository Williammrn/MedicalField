const { randomUUID } = require('node:crypto');

const {
    obterBanco
} = require('../database/connection.cjs');

class MappingRepository {

    buscar(entidade, idLocal) {

        return obterBanco().prepare(`
            SELECT id_servidor
            FROM sync_id_mapping
            WHERE entidade = ?
              AND id_local = ?
        `).get(entidade, idLocal) || null;
    }

    resolver(entidade, idLocal) {

        return this.buscar(
            entidade, idLocal
        )?.id_servidor || idLocal;
    }

    salvar(entidade, idLocal, idServidor) {

        const existente = this.buscar(
            entidade, idLocal
        );

        if (existente) {

            if (existente.id_servidor !== idServidor) {
                throw new Error('Conflito de identificadores');
            }

            return;
        }

        obterBanco().prepare(`
            INSERT INTO sync_id_mapping (
                id,
                entidade,
                id_local,
                id_servidor,
                criado_em
            )
            VALUES (?, ?, ?, ?, ?)
        `).run(
            randomUUID(),
            entidade,
            idLocal,
            idServidor,
            new Date().toISOString()
        );
    }
}

module.exports = MappingRepository;
