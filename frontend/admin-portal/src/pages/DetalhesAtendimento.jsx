import { useEffect, useState } from 'react'

import {
    Link,
    useParams
} from 'react-router-dom'

import {
    buscarAtendimento,
    buscarProntuario,
    buscarPessoa,
    listarMedicamentos,
    listarProcedimentos
} from '../services/admin'

import Documentos from '../components/Documentos'

function Campo({ titulo, valor }) {

    return (

        <div className="campo-detalhe">

            <small>{titulo}</small>

            <strong>{valor ?? 'Não informado'}</strong>

        </div>
    )
}

export default function DetalhesAtendimento() {

    const { id } = useParams()

    const [atendimento, setAtendimento] = useState(null)
    const [paciente, setPaciente] = useState(null)
    const [medicamentos, setMedicamentos] = useState(null)
    const [procedimentos, setProcedimentos] = useState(null)
    const [erro, setErro] = useState('')

    useEffect(() => {

        let ativo = true

        setAtendimento(null)
        setPaciente(null)
        setMedicamentos(null)
        setProcedimentos(null)
        setErro('')

        async function carregar() {

            try {

                const registro = await buscarAtendimento(id)

                if (!ativo) return

                setAtendimento(registro)

                const resultados = await Promise.allSettled([

                    buscarProntuario(registro.prontuario_id)
                        .then(p => buscarPessoa(p.pessoa_id)),

                    listarMedicamentos(id),

                    listarProcedimentos(id)

                ])

                if (!ativo) return

                if (resultados[0].status === 'fulfilled') {
                    setPaciente(resultados[0].value)
                }

                if (resultados[1].status === 'fulfilled') {
                    setMedicamentos(resultados[1].value.dados)
                }

                if (resultados[2].status === 'fulfilled') {
                    setProcedimentos(resultados[2].value.dados)
                }

            } catch {

                if (ativo) {
                    setErro('Não foi possível carregar o atendimento.')
                }
            }
        }

        carregar()

        return () => {
            ativo = false
        }

    }, [id])

    if (erro) {

        return <div className="erro">{erro}</div>
    }

    if (!atendimento) {

        return <p>Carregando atendimento...</p>
    }

    return (

        <section>

            <Link to="/atendimentos" className="link-acao">
                Voltar aos atendimentos
            </Link>

            <h1>Detalhes do atendimento</h1>

            <div className="painel">

                <h2>Paciente</h2>

                {paciente ? (

                    <div className="detalhes-grid">

                        <Campo titulo="Nome" valor={paciente.nome} />

                        <Campo titulo="CPF" valor={paciente.cpf} />

                        <Campo
                            titulo="Nascimento"
                            valor={paciente.data_nascimento}
                        />

                    </div>

                ) : (

                    <p>Dados do paciente indisponíveis.</p>

                )}

            </div>

            <div className="painel">

                <h2>Informações gerais</h2>

                <div className="detalhes-grid">

                    <Campo titulo="Status" valor={atendimento.status} />

                    <Campo titulo="Equipe" valor={atendimento.equipe} />

                    <Campo
                        titulo="Profissional responsável"
                        valor={atendimento.profissional_id}
                    />

                    <Campo
                        titulo="Local"
                        valor={atendimento.local_ocorrencia}
                    />

                    <Campo
                        titulo="Início"
                        valor={atendimento.data_hora_inicio}
                    />

                    <Campo
                        titulo="Finalização"
                        valor={atendimento.data_hora_fim}
                    />

                </div>

            </div>

            <div className="painel">

                <h2>Sinais vitais registrados</h2>

                <div className="detalhes-grid">

                    <Campo
                        titulo="Pressão sistólica"
                        valor={atendimento.pressao_sistolica}
                    />

                    <Campo
                        titulo="Pressão diastólica"
                        valor={atendimento.pressao_diastolica}
                    />

                    <Campo
                        titulo="Frequência cardíaca"
                        valor={atendimento.frequencia_cardiaca}
                    />

                    <Campo
                        titulo="Frequência respiratória"
                        valor={atendimento.frequencia_respiratoria}
                    />

                    <Campo
                        titulo="Saturação"
                        valor={atendimento.saturacao}
                    />

                    <Campo
                        titulo="Temperatura"
                        valor={atendimento.temperatura}
                    />

                </div>

            </div>

            <div className="painel">

                <h2>Glasgow e triagem</h2>

                <div className="detalhes-grid">

                    <Campo
                        titulo="Glasgow ocular"
                        valor={atendimento.glasgow_ocular}
                    />

                    <Campo
                        titulo="Glasgow verbal"
                        valor={atendimento.glasgow_verbal}
                    />

                    <Campo
                        titulo="Glasgow motor"
                        valor={atendimento.glasgow_motor}
                    />

                    <Campo
                        titulo="Glasgow total"
                        valor={atendimento.glasgow_total}
                    />

                    <Campo
                        titulo="Protocolo"
                        valor={atendimento.protocolo_triagem}
                    />

                    <Campo
                        titulo="Classificação registrada"
                        valor={atendimento.classificacao_triagem}
                    />

                </div>

            </div>

            <div className="painel">

                <h2>Medicamentos administrados</h2>

                {medicamentos === null && (
                    <p>Consulta indisponível.</p>
                )}

                {medicamentos?.length === 0 && (
                    <p>Nenhum medicamento registrado.</p>
                )}

                {medicamentos?.map(item => (

                    <div className="registro-linha" key={item.id}>

                        <div>

                            <strong>
                                {item.nome || item.medicamento_id}
                            </strong>

                            <p>
                                {item.dose} {item.unidade}
                            </p>

                            <p>{item.via_administracao}</p>

                        </div>

                    </div>

                ))}

            </div>

            <div className="painel">

                <h2>Procedimentos registrados</h2>

                {procedimentos === null && (
                    <p>Consulta indisponível.</p>
                )}

                {procedimentos?.length === 0 && (
                    <p>Nenhum procedimento registrado.</p>
                )}

                {procedimentos?.map(item => (

                    <div className="registro-linha" key={item.id}>

                        <div>

                            <strong>{item.descricao}</strong>

                            <p>{item.observacoes}</p>

                        </div>

                    </div>

                ))}

            </div>

            <div className="painel">

                <h2>Observações e destino</h2>

                <div className="detalhes-grid">

                    <Campo
                        titulo="Observações"
                        valor={atendimento.observacoes}
                    />

                    <Campo
                        titulo="Destino"
                        valor={atendimento.destino_paciente}
                    />

                    <Campo
                        titulo="Hospital"
                        valor={atendimento.hospital_destino}
                    />

                </div>

            </div>

            <Documentos
                key={atendimento.id}
                atendimento={atendimento}
            />

        </section>
    )
}
