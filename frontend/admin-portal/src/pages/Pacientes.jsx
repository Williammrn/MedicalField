import { useEffect, useState } from 'react'

import {
    listarPacientes,
    buscarPaciente
} from '../services/admin'

import Paginacao from '../components/Paginacao'

export default function Pacientes() {

    const [pacientes, setPacientes] = useState([])
    const [cpf, setCpf] = useState('')
    const [pagina, setPagina] = useState(1)
    const [total, setTotal] = useState(1)
    const [erro, setErro] = useState('')
    const [carregando, setCarregando] = useState(false)

    async function carregar(numero = pagina) {

        setErro('')
        setCarregando(true)

        try {

            const resultado = await listarPacientes(numero)

            setPacientes(resultado.dados)
            setTotal(resultado.totalPaginas)
            setPagina(numero)

        } catch {

            setPacientes([])
            setErro('Não foi possível consultar os pacientes.')

        } finally {

            setCarregando(false)
        }
    }

    async function pesquisar(evento) {

        evento.preventDefault()

        const documento = cpf.replace(/\D/g, '')

        if (documento.length !== 11) {

            setErro('Informe um CPF com 11 dígitos.')
            return
        }

        setErro('')
        setCarregando(true)

        try {

            const paciente = await buscarPaciente(documento)

            setPacientes([paciente])
            setPagina(1)
            setTotal(1)

        } catch (erro) {

            setPacientes([])

            setErro(
                erro.response?.status === 404
                    ? 'Paciente não encontrado.'
                    : 'Falha na consulta ao servidor.'
            )

        } finally {

            setCarregando(false)
        }
    }

    useEffect(() => {

        carregar(1)

    }, [])

    return (

        <section>

            <h1>Pacientes</h1>

            <p>Consulte os pacientes cadastrados no servidor.</p>

            <form className="filtros" onSubmit={pesquisar}>

                <input
                    aria-label="CPF do paciente"
                    placeholder="Pesquisar por CPF"
                    value={cpf}
                    maxLength={14}
                    onChange={e => setCpf(e.target.value)}
                />

                <button disabled={carregando}>
                    Pesquisar
                </button>

                <button
                    type="button"
                    disabled={carregando}
                    onClick={() => {
                        setCpf('')
                        carregar(1)
                    }}
                >
                    Listar todos
                </button>

            </form>

            {erro && <div className="erro">{erro}</div>}

            {carregando && <p>Carregando...</p>}

            <div className="painel tabela-container">

                <table>

                    <thead>
                        <tr>
                            <th>Nome</th>
                            <th>CPF</th>
                            <th>Nascimento</th>
                            <th>Telefone</th>
                        </tr>
                    </thead>

                    <tbody>

                        {pacientes.map(paciente => (

                            <tr key={paciente.id}>

                                <td>{paciente.nome}</td>
                                <td>{paciente.cpf}</td>
                                <td>{paciente.data_nascimento}</td>
                                <td>{paciente.telefone || '—'}</td>

                            </tr>

                        ))}

                    </tbody>

                </table>

                {!carregando && pacientes.length === 0 && (
                    <p>Nenhum registro encontrado.</p>
                )}

                <Paginacao
                    pagina={pagina}
                    total={total}
                    onChange={numero => {
                        if (!carregando) carregar(numero)
                    }}
                />

            </div>

        </section>
    )
}
