const express = require('express');

const {
    PessoaController
} = require('../controllers');

const roleMiddleware =
    require('../middlewares/roleMiddleware');

const asyncHandler =
    require('../middlewares/asyncHandler');

const router = express.Router();

const controller = new PessoaController();

router.use(
    roleMiddleware('ADMIN', 'SOCORRISTA')
);

// Listar pacientes.
router.get(
    '/',
    asyncHandler(controller.listar)
);

// Buscar paciente pelo CPF.
router.get(
    '/cpf/:cpf',
    asyncHandler(controller.buscarPorCpf)
);

// Buscar paciente pelo UUID.
router.get(
    '/:id',
    asyncHandler(controller.buscarPorId)
);

// Cadastrar paciente.
router.post(
    '/',
    asyncHandler(controller.criar)
);

// Atualizar paciente.
router.patch(
    '/:id',
    asyncHandler(controller.atualizar)
);

module.exports = router;
