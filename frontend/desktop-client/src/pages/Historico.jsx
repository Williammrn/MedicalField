import { useEffect, useState } from 'react'
import RegistrosAtendimento from '../components/RegistrosAtendimento'

import { formatarCPF } from '../utils/cpf'

export default function Historico() {

    const [atendimentos, setAtendimentos] = useState([])
    const [pesquisa, setPesquisa] = useState('')
    const [carregando, setCarregando] = useState(true)
    const [erro, setErro] = useState('')
    const [selecionado, setSelecionado] = useState(null)

    useEffect(() => {

        window.medicalfield.atendimento.listar()

            .then(setAtendimentos)

            .catch(() => {

                setErro(
                    'Não foi possível consultar o histórico.'
                )
            })

            .finally(() => setCarregando(false))

    }, [])

    const filtrados = atendimentos.filter(item => {

        const termo = pesquisa.trim().toLowerCase()

        return (

            item.paciente_nome
                .toLowerCase().includes(termo) ||

            formatarCPF(item.paciente_cpf)
                .includes(termo) ||

            item.paciente_cpf.includes(termo)
        )
    })

    return (

        <section className="pagina">

            <h1>Histórico de atendimentos</h1>

            <p>Consulte os atendimentos registrados localmente.</p>

            <br />

            <input
                placeholder="Pesquisar por nome ou CPF"
                value={pesquisa}
                onChange={e => setPesquisa(e.target.value)}
            />

            <br />
            <br />

            {carregando && <p>Carregando...</p>}

            {erro && <p role="alert">{erro}</p>}

            {!carregando && !erro && filtrados.length === 0 && (

                <div className="aviso">
                    Nenhum atendimento encontrado.
                </div>
            )}

            {filtrados.map(item => (

                <div className="historico-card" key={item.id}>

                    <div>

                        <h3>{item.paciente_nome}</h3>

                        <p>CPF: {formatarCPF(item.paciente_cpf)}</p>

                        <p>
                            {new Date(
                                item.data_hora_inicio
                            ).toLocaleString('pt-BR')}
                        </p>

                        <span className="status-atendimento">
                            {item.status}
                        </span>

                    </div>

                    <button
                        onClick={() =>
                            setSelecionado(
                                selecionado?.id === item.id
                                    ? null
                                    : item
                            )
                        }
                    >
                        {selecionado?.id === item.id
                            ? 'Fechar'
                            : 'Visualizar'}
                    </button>

                    {selecionado?.id === item.id && (

                        <div className="detalhes-atendimento">

                            <h3>Detalhes do atendimento</h3>

                            <RegistrosAtendimento
                                key={item.id}
                                atendimentoId={item.id}
                                onFinalizar={resultado => {
                                    setAtendimentos(anteriores =>
                                        anteriores.map(registro =>
                                            registro.id === resultado.id
                                                ? {...registro, ...resultado}
                                                : registro
                                        )
                                    )
                                }}
                            />

                            <p>Equipe: {item.equipe || '-'}</p>

                            <p>
                                Local: {item.local_ocorrencia || '-'}
                            </p>

                            <p>
                                Observações: {item.observacoes || '-'}
                            </p>

                            <p>
                                Destino: {item.destino_paciente || '-'}
                            </p>

                            <p>
                                Hospital: {item.hospital_destino || '-'}
                            </p>

                        </div>

                    )}

                </div>

            ))}

        </section>
    )
}
