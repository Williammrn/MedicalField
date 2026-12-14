const express = require('express');

const pessoaRoutes =
    require('./pessoaRoutes');

const auditLogRoutes =
    require('./auditLogRoutes');

const syncRoutes =
    require('./syncRoutes');

const router = express.Router();

router.use('/pessoa', pessoaRoutes);

router.use('/log', auditLogRoutes);

router.use('/sync', syncRoutes);

module.exports = router;
