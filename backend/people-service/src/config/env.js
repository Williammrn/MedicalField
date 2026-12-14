const path = require('path');

require('dotenv').config({
    path: path.resolve(__dirname, '../../../../.env')
});

function required(name) {
    const value = process.env[name];

    if (!value) {
        throw new Error(`Variavel obrigatoria ausente: ${name}`);
    }

    return value;
}

const env = {
    nodeEnv: process.env.NODE_ENV || 'development',

    server: {
        port: Number(process.env.PEOPLE_PORT || 8082),
        host: process.env.PEOPLE_HOST || '127.0.0.1'
    },

    database: {
        host: process.env.PEOPLE_DB_HOST || '127.0.0.1',
        port: Number(process.env.PEOPLE_DB_PORT || 5432),
        name: process.env.PEOPLE_DB_NAME || 'medicalfield',
        user: required('PEOPLE_DB_USER'),
        password: required('PEOPLE_DB_PASSWORD'),
        schema: 'people'
    },

    jwt: {
        issuer: process.env.JWT_ISSUER || 'medicalfield-auth',
        audience: process.env.JWT_AUDIENCE || 'medicalfield-api',
        publicKeyPath: process.env.JWT_PUBLIC_KEY_PATH ||
            path.join(
                require('os').homedir(),
                '.medicalfield',
                'keys',
                'public.pem'
            )
    }
};

module.exports = env;
