import { useEffect, useState } from 'react'

const api = window.medicalfield.registros

export default function RegistrosAtendimento({
    atendimentoId,
    onFinalizar
}) {

    const [aba, setAba] = useState('Medicamentos')
    const [catalogo, setCatalogo] = useState([])
    const [registros, setRegistros] = useState(null)
    const [dados, setDados] = useState({})
    const [erro, setErro] = useState('')
    const [salvando, setSalvando] = useState(false)
    const [confirmar, setConfirmar] = useState(false)

    async function carregar() {

        const resposta = await api.consultar(atendimentoId)

        setRegistros(resposta)
    }

    useEffect(() => {

        setRegistros(null)
        setDados({})
        setErro('')
        setConfirmar(false)

        Promise.all([
            carregar(),
            api.catalogo().then(setCatalogo)
        ]).catch(() => {
            setErro('Não foi possível carregar os registros.')
        })

    }, [atendimentoId])

    function atualizar(campo, valor) {

        setDados(anterior => ({
            ...anterior,
            [campo]: valor
        }))
    }

    async function salvar(evento) {

        evento.preventDefault()

        if (salvando) return

        setSalvando(true)
        setErro('')

        try {

            if (aba === 'Medicamentos') {

                await api.medicamento(
                    atendimentoId, dados
                )

            } else {

                await api.procedimento(
                    atendimentoId, dados
                )
            }

            setDados({})

            await carregar()

        } catch {

            setErro('Não foi possível concluir a operação. Consulte os registros antes de tentar novamente.')

        } finally {

            setSalvando(false)
        }
    }

    async function finalizar() {

        if (salvando) return

        setSalvando(true)
        setErro('')

        try {

            const resultado =
                await api.finalizar(atendimentoId)

            setRegistros(anterior => ({
                ...anterior,
                atendimento: resultado
            }))

            setConfirmar(false)

            onFinalizar?.(resultado)

        } catch {

            setErro('Não foi possível finalizar o atendimento.')

        } finally {

            setSalvando(false)
        }
    }

    if (!registros) {

        return <p>{erro || 'Carregando registros...'}</p>
    }

    const aberto =
        registros.atendimento.status === 'ABERTO'

    const lista = aba === 'Medicamentos'
        ? registros.medicamentos
        : registros.procedimentos

    return (

        <div className="registros-clinicos">

            <h2>Registros do atendimento</h2>

            <p>Status: {registros.atendimento.status}</p>

            <div className="abas">

                {['Medicamentos', 'Procedimentos'].map(item => (

                    <button
                        type="button"
                        key={item}
                        disabled={salvando}
                        className={aba === item ? 'ativa' : ''}
                        onClick={() => {
                            setAba(item)
                            setDados({})
                        }}
                    >
                        {item}
                    </button>

                ))}

            </div>

            {aberto && (

                <form onSubmit={salvar}>

                    <fieldset disabled={salvando}>

                        <div className="form-grid">

                            {aba === 'Medicamentos' ? (

                                <>

                                    <div className="campo largura-total">

                                        <label>Medicamento registrado</label>

                                        <select
                                            value={dados.medicamento_id || ''}
                                            onChange={e =>
                                                atualizar(
                                                    'medicamento_id',
                                                    e.target.value
                                                )
                                            }
                                            required
                                        >
                                            <option value="">
                                                Selecione
                                            </option>

                                            {catalogo.map(item => (

                                                <option
                                                    key={item.id}
                                                    value={item.id}
                                                >
                                                    {item.nome}
                                                </option>

                                            ))}

                                        </select>

                                    </div>

                                    {[
                                        ['dose', 'Dose registrada'],
                                        ['unidade', 'Unidade'],
                                        ['via_administracao', 'Via registrada']
                                    ].map(([campo, titulo]) => (

                                        <div className="campo" key={campo}>

                                            <label>{titulo}</label>

                                            <input
                                                value={dados[campo] || ''}
                                                onChange={e =>
                                                    atualizar(
                                                        campo,
                                                        e.target.value
                                                    )
                                                }
                                                required
                                            />

                                        </div>

                                    ))}

                                </>

                            ) : (

                                <div className="campo largura-total">

                                    <label>Procedimento realizado</label>

                                    <textarea
                                        rows={3}
                                        value={dados.descricao || ''}
                                        onChange={e =>
                                            atualizar(
                                                'descricao',
                                                e.target.value
                                            )
                                        }
                                        required
                                    />

                                </div>

                            )}

                            <div className="campo largura-total">

                                <label>Observações</label>

                                <textarea
                                    rows={3}
                                    value={dados.observacoes || ''}
                                    onChange={e =>
                                        atualizar(
                                            'observacoes',
                                            e.target.value
                                        )
                                    }
                                />

                            </div>

                        </div>

                        <button type="submit">
                            {salvando
                                ? 'Salvando...'
                                : 'Adicionar registro'}
                        </button>

                    </fieldset>

                </form>

            )}

            <h3>Registros realizados</h3>

            {lista.length === 0 && (

                <p>Nenhum registro encontrado.</p>

            )}

            {lista.map(item => (

                <div className="registro-item" key={item.id}>

                    <strong>
                        {item.medicamento_nome || item.descricao}
                    </strong>

                    {item.medicamento_nome && (

                        <p>
                            {item.dose} {item.unidade}
                            {' — '}
                            {item.via_administracao}
                        </p>

                    )}

                    <p>
                        {new Date(item.data_hora)
                            .toLocaleString('pt-BR')}
                    </p>

                    <p>{item.observacoes}</p>

                </div>

            ))}

            {erro && <p role="alert">{erro}</p>}

            {aberto && (

                <div className="finalizacao">

                    {confirmar ? (

                        <>

                            <p>
                                Confirma a finalização?
                                Novos registros serão bloqueados.
                            </p>

                            <div className="acoes">

                                <button
                                    disabled={salvando}
                                    onClick={finalizar}
                                >
                                    Confirmar finalização
                                </button>

                                <button
                                    className="secundario"
                                    disabled={salvando}
                                    onClick={() => setConfirmar(false)}
                                >
                                    Cancelar
                                </button>

                            </div>

                        </>

                    ) : (

                        <button
                            disabled={salvando}
                            onClick={() => setConfirmar(true)}
                        >
                            Finalizar atendimento
                        </button>

                    )}

                </div>

            )}

        </div>
    )
}
