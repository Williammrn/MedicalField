const { DatabaseSync } = require('node:sqlite');
const { app } = require('electron');

const path = require('node:path');
const fs = require('node:fs');

let db = null;

function iniciarBanco() {

    if (db) {
        return db;
    }

    const pasta = app.getPath('userData');

    fs.mkdirSync(pasta, { recursive: true });

    const arquivo = path.join(
        pasta,
        'medicalfield.sqlite'
    );

    db = new DatabaseSync(arquivo);

    try {

        db.exec('PRAGMA foreign_keys = ON');

        const versao = db.prepare(
            'PRAGMA user_version'
        ).get().user_version;

        if (versao === 0) {

            const pastaSql = path.join(
                __dirname,
                'sql'
            );

            const scripts = fs.readdirSync(pastaSql)
                .filter(nome => nome.endsWith('.sql'))
                .sort();

            if (scripts.length === 0) {
                throw new Error('Scripts SQL nao encontrados');
            }

            for (const script of scripts) {

                const sql = fs.readFileSync(
                    path.join(pastaSql, script),
                    'utf8'
                );

                db.exec(sql);

                console.log('SQL executado:', script);
            }

            db.exec('PRAGMA user_version = 1');

        } else if (versao !== 1 && versao !== 2) {

            throw new Error('Versao do banco incompatível');
        }

        db.exec('PRAGMA foreign_keys = ON');

        // Migracao da outbox para permitir FINALIZACAO.
        if (db.prepare('PRAGMA user_version').get().user_version < 2) {

            const tabela = db.prepare(`
                SELECT sql
                FROM sqlite_master
                WHERE type = 'table'
                AND name = 'outbox'
            `).get();

            if (!tabela?.sql) {
                throw new Error('Tabela outbox nao encontrada');
            }

            if (!tabela.sql.includes("'FINALIZACAO'")) {

                const sql = tabela.sql
                    .replace(
                        /CREATE TABLE (?:IF NOT EXISTS )?outbox/i,
                        'CREATE TABLE outbox_nova'
                    )
                    .replace(
                        "'DELETE'",
                        "'FINALIZACAO', 'DELETE'"
                    );

                if (!sql.includes("'FINALIZACAO'") ||
                    !sql.includes('outbox_nova')) {
                    throw new Error('Migracao invalida');
                }

                const objetos = db.prepare(`
                    SELECT sql
                    FROM sqlite_master
                    WHERE tbl_name = 'outbox'
                    AND type IN ('index', 'trigger')
                    AND sql IS NOT NULL
                `).all();

                db.exec('BEGIN IMMEDIATE');

                try {

                    db.exec(sql);

                    db.exec(`
                        INSERT INTO outbox_nova
                        SELECT * FROM outbox;

                        DROP TABLE outbox;

                        ALTER TABLE outbox_nova
                        RENAME TO outbox;
                    `);

                    for (const objeto of objetos) {
                        db.exec(objeto.sql);
                    }

                    db.exec('PRAGMA user_version = 2');
                    db.exec('COMMIT');

                } catch (erro) {

                    db.exec('ROLLBACK');
                    throw erro;
                }

            } else {

                db.exec('PRAGMA user_version = 2');
            }
        }

        db.exec('PRAGMA journal_mode = WAL');

        console.log('SQLite conectado:', arquivo);

        return db;

    } catch (erro) {

        fecharBanco();

        throw erro;
    }
}

function obterBanco() {

    if (!db) {
        throw new Error('Banco nao inicializado');
    }

    return db;
}

function fecharBanco() {

    if (db) {

        db.close();

        db = null;
    }
}

module.exports = {

    iniciarBanco,
    obterBanco,
    fecharBanco
};
