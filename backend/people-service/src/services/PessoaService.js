const {
    UniqueConstraintError
} = require('sequelize');

const {
    PessoaRepository
} = require('../repositories');

const {
    criarPessoaSchema,
    atualizarPessoaSchema,
    listarPessoasSchema,
    uuidSchema,
    cpfSchema
} = require('../validators/pessoaValidator');

const {
    obterPaginacao,
    montarRespostaPaginada
} = require('../utils/pagination');

const AppError = require('../utils/AppError');

class PessoaService {

    constructor(
        pessoaRepository = new PessoaRepository()
    ) {
        this.pessoaRepository = pessoaRepository;
    }

    async listar(query = {}) {

        const filtros =
            listarPessoasSchema.parse(query);

        const { page, limit, offset } =
            obterPaginacao(filtros);

        let resultado;

        if (filtros.nome) {

            resultado =
                await this.pessoaRepository.buscarPorNome(
                    filtros.nome,
                    { limit, offset }
                );

        } else {

            resultado =
                await this.pessoaRepository.listarTodos({
                    limit,
                    offset
                });
        }

        return montarRespostaPaginada(
            resultado.rows,
            resultado.count,
            page,
            limit
        );
    }

    async buscarPorId(id, transaction) {

        id = uuidSchema.parse(id);

        const pessoa =
            await this.pessoaRepository.buscarPorId(
                id,
                transaction
            );

        if (!pessoa) {
            throw new AppError(
                'Paciente nao encontrado',
                404,
                'PESSOA_NOT_FOUND'
            );
        }

        return pessoa;
    }

    async buscarPorCpf(cpf, transaction) {

        cpf = cpfSchema.parse(cpf);

        const pessoa =
            await this.pessoaRepository.buscarPorCpf(
                cpf,
                transaction
            );

        if (!pessoa) {
            throw new AppError(
                'Paciente nao encontrado',
                404,
                'PESSOA_NOT_FOUND'
            );
        }

        return pessoa;
    }

    async criar(dados, transaction) {

        const pessoa =
            criarPessoaSchema.parse(dados);

        const existente =
            await this.pessoaRepository.buscarPorCpf(
                pessoa.cpf,
                transaction
            );

        if (existente) {
            throw new AppError(
                'CPF ja cadastrado',
                409,
                'CPF_ALREADY_EXISTS',
                {
                    pessoa_id: existente.id
                }
            );
        }

        try {

            return await this.pessoaRepository.criar(
                pessoa,
                transaction
            );

        } catch (error) {

            if (error instanceof UniqueConstraintError) {

                throw new AppError(
                    'Identificador ou CPF ja cadastrado',
                    409,
                    'PESSOA_ALREADY_EXISTS'
                );
            }

            throw error;
        }
    }

    async atualizar(id, dados, transaction) {

        id = uuidSchema.parse(id);

        const alteracoes =
            atualizarPessoaSchema.parse(dados);

        const pessoa =
            await this.pessoaRepository.atualizar(
                id,
                alteracoes,
                transaction
            );

        if (!pessoa) {

            throw new AppError(
                'Paciente nao encontrado',
                404,
                'PESSOA_NOT_FOUND'
            );
        }

        return pessoa;
    }
}

module.exports = PessoaService;
