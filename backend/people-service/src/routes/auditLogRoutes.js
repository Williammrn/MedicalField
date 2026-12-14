const express = require('express');

const {
    AuditLogController
} = require('../controllers');

const roleMiddleware =
    require('../middlewares/roleMiddleware');

const deviceMiddleware =
    require('../middlewares/deviceMiddleware');

const asyncHandler =
    require('../middlewares/asyncHandler');

const router = express.Router();

const controller = new AuditLogController();

// Consultar logs administrativos.
router.get(
    '/',
    roleMiddleware('ADMIN'),
    asyncHandler(controller.listar)
);

// Receber logs do aplicativo offline.
router.post(
    '/',
    roleMiddleware('ADMIN', 'SOCORRISTA'),
    deviceMiddleware,
    asyncHandler(controller.registrarCliente)
);


// Consultar operacoes dos socorristas.
router.get(
    '/client',
    roleMiddleware('ADMIN'),
    asyncHandler(controller.listarCliente)
);

module.exports = router;
