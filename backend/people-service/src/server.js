const app = require('./app');
const env = require('./config/env');

const {
    sequelize,
    connectDatabase
} = require('./config/database');

async function startServer() {
    try {
        await connectDatabase();

        const server = app.listen(
            env.server.port,
            env.server.host,
            () => {
                console.log(
                    '[SERVER] MedicalField People Service'
                );

                console.log(
                    `[SERVER] http://${env.server.host}:${env.server.port}`
                );

                console.log(
                    `[SERVER] Ambiente: ${env.nodeEnv}`
                );
            }
        );

        server.on('error', async (error) => {
            console.error(
                '[SERVER] Falha no servidor:',
                error.code || error.name
            );

            await sequelize.close();
            process.exit(1);
        });

        let stopping = false;

        async function shutdown(signal) {
            if (stopping) return;

            stopping = true;

            console.log(`[SERVER] Encerrando: ${signal}`);

            const timeout = setTimeout(() => {
                process.exit(1);
            }, 10000);

            timeout.unref();

            server.close(async () => {
                try {
                    await sequelize.close();
                    clearTimeout(timeout);
                    process.exit(0);
                } catch {
                    process.exit(1);
                }
            });
        }

        process.on('SIGINT', () => shutdown('SIGINT'));
        process.on('SIGTERM', () => shutdown('SIGTERM'));

    } catch (error) {
        console.error(
            '[SERVER] Falha na inicializacao:',
            error.original?.code || error.message
        );

        await sequelize.close().catch(() => {});
        process.exit(1);
    }
}

startServer();
