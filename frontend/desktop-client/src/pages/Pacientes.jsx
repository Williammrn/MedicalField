import { useState } from 'react'

import BuscaCPF from '../components/BuscaCPF'
import CadastroPaciente from '../components/CadastroPaciente'

import { formatarCPF } from '../utils/cpf'

export default function Pacientes({
    onAtendimento,
    modoAtendimento = false
}) {

    const [paciente, setPaciente] = useState(null)
    const [cpf, setCpf] = useState('')
    const [pesquisado, setPesquisado] = useState(false)
    const [cadastrar, setCadastrar] = useState(false)
    const [carregando, setCarregando] = useState(false)
    const [erro, setErro] = useState('')

    async function buscar(valor) {

        setCpf(valor)
        setCarregando(true)
        setErro('')
        setPaciente(null)
        setCadastrar(false)
        setPesquisado(false)

        try {

            const resposta =
                await window.medicalfield.pessoa
                    .buscarPorCPF(valor)

            setPaciente(resposta)
            setPesquisado(true)

        } catch {

            setErro('Não foi possível consultar o paciente.')

        } finally {

            setCarregando(false)
        }
    }

    async function salvar(dados) {

        const resposta =
            await window.medicalfield.pessoa
                .cadastrar(dados)

        setPaciente(resposta)
        setCadastrar(false)
    }

    return (

        <section className="pagina">

            <h1>
                {modoAtendimento
                    ? 'Novo atendimento'
                    : 'Pacientes'}
            </h1>

            <p>
                {modoAtendimento
                    ? 'Selecione ou cadastre o paciente para iniciar o atendimento.'
                    : 'Consulte ou cadastre um paciente.'}
            </p>

            {!cadastrar && (
                <>
                    <BuscaCPF
                        onBuscar={buscar}
                        carregando={carregando}
                    />

                    <div style={{ marginTop: '20px' }}>
                        <button
                            disabled={carregando}
                            onClick={() => {
                                setPaciente(null)
                                setCpf('')
                                setPesquisado(false)
                                setErro('')
                                setCadastrar(true)
                            }}
                        >
                            + Cadastrar novo paciente
                        </button>
                    </div>
                </>
            )}

            {erro && (
                <div className="mensagem-erro">
                    {erro}
                </div>
            )}

            {pesquisado && !paciente && !cadastrar && (

                <div className="aviso">

                    <h3>Paciente não encontrado localmente</h3>

                    <p>
                        O cadastro será conciliado com o servidor
                        durante a sincronização.
                    </p>

                    <br />

                    <button onClick={() => setCadastrar(true)}>
                        Cadastrar paciente
                    </button>

                </div>
            )}

            {cadastrar && (

                <CadastroPaciente
                    key={cpf}
                    cpf={cpf}
                    onSalvar={salvar}
                    onCancelar={() => setCadastrar(false)}
                />

            )}

            {paciente && (

                <div className="paciente-card">

                    <h2>{paciente.nome}</h2>

                    <div className="form-grid">

                        <div>
                            <label>CPF</label>
                            <p>{formatarCPF(paciente.cpf)}</p>
                        </div>

                        <div>
                            <label>Nascimento</label>
                            <p>{paciente.data_nascimento}</p>
                        </div>

                        <div>
                            <label>Sexo</label>
                            <p>{paciente.sexo || '-'}</p>
                        </div>

                        <div>
                            <label>Telefone</label>
                            <p>{paciente.telefone || '-'}</p>
                        </div>

                        <div className="largura-total">
                            <label>Endereço</label>
                            <p>{paciente.endereco || '-'}</p>
                        </div>

                    </div>

                    <button
                        onClick={() => onAtendimento(paciente)}
                    >
                        {modoAtendimento
                            ? 'Iniciar atendimento'
                            : 'Novo atendimento'}
                    </button>

                </div>
            )}

        </section>
    )
}
