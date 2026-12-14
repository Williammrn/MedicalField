const express = require('express');

const {
    SyncController
} = require('../controllers');

const roleMiddleware =
    require('../middlewares/roleMiddleware');

const deviceMiddleware =
    require('../middlewares/deviceMiddleware');

const asyncHandler =
    require('../middlewares/asyncHandler');

const router = express.Router();

const controller = new SyncController();

router.use(
    roleMiddleware('ADMIN', 'SOCORRISTA')
);

router.use(deviceMiddleware);

// Enviar operacoes realizadas offline.
router.post(
    '/push',
    asyncHandler(controller.push)
);

// Baixar alteracoes do servidor.
router.get(
    '/pull',
    asyncHandler(controller.pull)
);

module.exports = router;
