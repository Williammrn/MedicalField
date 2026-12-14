const express = require('express');
const helmet = require('helmet');

const auditMiddleware =
    require('./middlewares/auditMiddleware');

const authMiddleware =
    require('./middlewares/authMiddleware');

const errorMiddleware =
    require('./middlewares/errorMiddleware');

const AppError = require('./utils/AppError');

const routes = require('./routes');

const app = express();

app.disable('x-powered-by');

app.set('trust proxy', false);

// Auditoria das requisicoes.
app.use(auditMiddleware);

// Cabecalhos de seguranca.
app.use(helmet());

// Impedir armazenamento de respostas em cache.
app.use((req, res, next) => {

    res.set('Cache-Control', 'no-store');

    next();
});

// Autenticacao obrigatoria.
app.use(authMiddleware);

// Interpretacao do JSON.
app.use(express.json({
    limit: '1mb'
}));

// Rotas da aplicacao.
app.use(routes);

// Rotas inexistentes.
app.use((req, res, next) => {

    return next(new AppError(
        'Rota nao encontrada',
        404,
        'ROUTE_NOT_FOUND'
    ));
});

// Tratamento centralizado de erros.
app.use(errorMiddleware);

module.exports = app;
