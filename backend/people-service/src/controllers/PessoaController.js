const {
    PessoaService
} = require('../services');

class PessoaController {

    constructor(
        pessoaService = new PessoaService()
    ) {

        this.pessoaService = pessoaService;

        this.listar = this.listar.bind(this);
        this.buscarPorId = this.buscarPorId.bind(this);
        this.buscarPorCpf = this.buscarPorCpf.bind(this);
        this.criar = this.criar.bind(this);
        this.atualizar = this.atualizar.bind(this);
    }

    async listar(req, res) {

        const resultado =
            await this.pessoaService.listar(
                req.query
            );

        return res.status(200).json(resultado);
    }

    async buscarPorId(req, res) {

        const pessoa =
            await this.pessoaService.buscarPorId(
                req.params.id
            );

        return res.status(200).json(pessoa);
    }

    async buscarPorCpf(req, res) {

        const pessoa =
            await this.pessoaService.buscarPorCpf(
                req.params.cpf
            );

        return res.status(200).json(pessoa);
    }

    async criar(req, res) {

        const pessoa =
            await this.pessoaService.criar(
                req.body
            );

        res.location(`/pessoa/${pessoa.id}`);

        return res.status(201).json(pessoa);
    }

    async atualizar(req, res) {

        const pessoa =
            await this.pessoaService.atualizar(
                req.params.id,
                req.body
            );

        return res.status(200).json(pessoa);
    }
}

module.exports = PessoaController;
