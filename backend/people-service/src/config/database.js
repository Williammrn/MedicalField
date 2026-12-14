const { Sequelize } = require('sequelize');
const env = require('./env');

const sequelize = new Sequelize(
    env.database.name,
    env.database.user,
    env.database.password,
    {
        host: env.database.host,
        port: env.database.port,
        dialect: 'postgres',

        logging: false,

        timezone: '+00:00',

        define: {
            schema: env.database.schema,
            freezeTableName: true,
            underscored: true
        },

        pool: {
            max: 10,
            min: 0,
            acquire: 30000,
            idle: 10000
        }
    }
);

async function connectDatabase() {
    await sequelize.authenticate();

    console.log(
        '[DATABASE] PostgreSQL conectado com sucesso.'
    );

    console.log(
        `[DATABASE] Schema: ${env.database.schema}`
    );
}

module.exports = {
    sequelize,
    connectDatabase
};
