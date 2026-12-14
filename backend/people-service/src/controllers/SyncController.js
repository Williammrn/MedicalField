const {
    SyncService
} = require('../services');

class SyncController {

    constructor(
        syncService = new SyncService()
    ) {

        this.syncService = syncService;

        this.push = this.push.bind(this);
        this.pull = this.pull.bind(this);
    }

    async push(req, res) {

        const resultado =
            await this.syncService.push(
                req.body,
                req.auth
            );

        return res.status(200).json(resultado);
    }

    async pull(req, res) {

        const resultado =
            await this.syncService.pull(
                req.query,
                req.auth
            );

        return res.status(200).json(resultado);
    }
}

module.exports = SyncController;
