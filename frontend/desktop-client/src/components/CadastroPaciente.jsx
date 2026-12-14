import { useState } from 'react'

import { formatarCPF } from '../utils/cpf'

export default function CadastroPaciente({
    cpf,
    onSalvar,
    onCancelar
}) {

    const [dados, setDados] = useState({
        cpf: cpf || '',

        nome: '',
        data_nascimento: '',
        sexo: '',
        telefone: '',
        endereco: ''
    })

    const [salvando, setSalvando] = useState(false)
    const [erro, setErro] = useState('')

    function atualizar(campo, valor) {

        setDados(anterior => ({
            ...anterior,
            [campo]: valor
        }))
    }

    async function salvar(evento) {

        evento.preventDefault()

        setSalvando(true)
        setErro('')

        try {

            await onSalvar({
                ...dados,
                cpf: dados.cpf.replace(/\D/g, '')
            })

        } catch {

            setErro('Não foi possível salvar o paciente.')

        } finally {

            setSalvando(false)
        }
    }

    return (

        <form onSubmit={salvar}>

            <h2>Cadastrar paciente</h2>

            <div className="form-grid">

                <div className="campo">

                    <label htmlFor="cad-cpf">CPF</label>

                    <input
                        id="cad-cpf"
                        value={formatarCPF(dados.cpf)}
                        onChange={e =>
                            atualizar(
                                'cpf',
                                e.target.value
                                    .replace(/\D/g, '')
                                    .slice(0, 11)
                            )
                        }
                        maxLength={14}
                        inputMode="numeric"
                        required
                    />

                </div>

                <div className="campo">

                    <label htmlFor="cad-nome">Nome completo</label>

                    <input
                        id="cad-nome"
                        value={dados.nome}
                        maxLength={150}
                        onChange={e =>
                            atualizar('nome', e.target.value)
                        }
                        required
                    />

                </div>

                <div className="campo">

                    <label htmlFor="cad-nascimento">
                        Data de nascimento
                    </label>

                    <input
                        id="cad-nascimento"
                        type="date"
                        value={dados.data_nascimento}
                        onChange={e =>
                            atualizar(
                                'data_nascimento',
                                e.target.value
                            )
                        }
                        required
                    />

                </div>

                <div className="campo">

                    <label htmlFor="cad-sexo">Sexo</label>

                    <select
                        id="cad-sexo"
                        value={dados.sexo}
                        onChange={e =>
                            atualizar('sexo', e.target.value)
                        }
                    >
                        <option value="">Selecione</option>
                        <option value="MASCULINO">
                            Masculino
                        </option>
                        <option value="FEMININO">
                            Feminino
                        </option>
                        <option value="NAO_INFORMADO">
                            Não informado
                        </option>
                    </select>

                </div>

                <div className="campo">

                    <label htmlFor="cad-telefone">
                        Telefone
                    </label>

                    <input
                        id="cad-telefone"
                        type="tel"
                        maxLength={20}
                        value={dados.telefone}
                        onChange={e =>
                            atualizar('telefone', e.target.value)
                        }
                    />

                </div>

                <div className="campo largura-total">

                    <label htmlFor="cad-endereco">
                        Endereço
                    </label>

                    <textarea
                        id="cad-endereco"
                        rows={3}
                        value={dados.endereco}
                        onChange={e =>
                            atualizar('endereco', e.target.value)
                        }
                    />

                </div>

            </div>

            {erro && (
                <div className="mensagem-erro" role="alert">
                    {erro}
                </div>
            )}

            <div className="acoes">

                <button
                    type="submit"
                    disabled={salvando}
                >
                    {salvando
                        ? 'Salvando...'
                        : 'Salvar paciente'}
                </button>

                <button
                    type="button"
                    className="secundario"
                    onClick={onCancelar}
                    disabled={salvando}
                >
                    Cancelar
                </button>

            </div>

        </form>
    )
}
