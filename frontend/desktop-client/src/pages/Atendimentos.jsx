import { useState } from 'react'
import RegistrosAtendimento from '../components/RegistrosAtendimento'

const protocolos = {
    MANCHESTER: [
        'VERMELHO', 'LARANJA',
        'AMARELO', 'VERDE', 'AZUL'
    ],
    START: [
        'VERMELHO', 'AMARELO',
        'VERDE', 'PRETO'
    ]
}

const limites = {
    pressao_sistolica: { min: 0, step: 1 },
    pressao_diastolica: { min: 0, step: 1 },
    frequencia_cardiaca: { min: 0, step: 1 },
    frequencia_respiratoria: { min: 0, step: 1 },
    saturacao: { min: 0, max: 100, step: 'any' },
    temperatura: { step: 'any' },
    glasgow_ocular: { min: 1, max: 4, step: 1 },
    glasgow_verbal: { min: 1, max: 5, step: 1 },
    glasgow_motor: { min: 1, max: 6, step: 1 }
}

const campos = {

    Geral: [
        ['equipe', 'Equipe responsável'],
        ['local_ocorrencia', 'Local da ocorrência'],
        ['observacoes', 'Observações', 'textarea']
    ],

    'Sinais vitais': [
        ['pressao_sistolica', 'Pressão sistólica', 'number'],
        ['pressao_diastolica', 'Pressão diastólica', 'number'],
        ['frequencia_cardiaca', 'Frequência cardíaca', 'number'],
        ['frequencia_respiratoria', 'Frequência respiratória', 'number'],
        ['saturacao', 'Saturação (%)', 'number'],
        ['temperatura', 'Temperatura (°C)', 'number']
    ],

    Glasgow: [
        ['glasgow_ocular', 'Resposta ocular', 'number'],
        ['glasgow_verbal', 'Resposta verbal', 'number'],
        ['glasgow_motor', 'Resposta motora', 'number']
    ],

    Triagem: [
        ['protocolo_triagem', 'Protocolo'],
        ['classificacao_triagem', 'Classificação registrada']
    ],

    Destino: [
        ['destino_paciente', 'Destino do paciente'],
        ['hospital_destino', 'Hospital de destino']
    ]
}

export default function Atendimentos({
    paciente,
    voltar
}) {

    const [aba, setAba] = useState('Geral')
    const [dados, setDados] = useState({})
    const [salvando, setSalvando] = useState(false)
    const [registro, setRegistro] = useState(null)
    const [erro, setErro] = useState('')

    function atualizar(campo, valor) {

        setDados(anterior => ({
            ...anterior,
            [campo]: valor,
            ...(campo === 'protocolo_triagem'
                ? { classificacao_triagem: '' }
                : {})
        }))
    }

    async function salvar(evento) {

        evento.preventDefault()

        if (salvando || registro) return

        if (!dados.equipe?.trim()) {
            setAba('Geral')
            setErro('Informe a equipe responsável.')
            return
        }

        setSalvando(true)
        setErro('')

        try {

            const resposta =
                await window.medicalfield.atendimento
                    .criar(paciente.id, dados)

            setRegistro(resposta)

        } catch (falha) {

            const mensagem = falha?.message || ''

            const erros = {
                'Protocolo invalido':
                    'Selecione um protocolo válido.',
                'Classificacao invalida':
                    'Selecione uma classificação válida.',
                'Equipe obrigatoria':
                    'Informe a equipe responsável.',
                'Valor fora do intervalo':
                    'Revise os valores numéricos informados.',
                'Valor inteiro obrigatorio':
                    'Revise os campos que exigem números inteiros.',
                'Valor numerico invalido':
                    'Existe um valor numérico inválido.',
                'Limite de caracteres excedido':
                    'Um dos campos excedeu o limite de caracteres.'
            }

            const chave = Object.keys(erros).find(
                item => mensagem.includes(item)
            )

            setErro(
                chave
                    ? erros[chave]
                    : 'Não foi possível salvar o atendimento.'
            )

        } finally {

            setSalvando(false)
        }
    }

    if (!paciente) {

        return (

            <section className="pagina">

                <h1>Novo atendimento</h1>

                <p>Selecione um paciente.</p>

                <br />

                <button onClick={voltar}>
                    Pesquisar paciente
                </button>

            </section>
        )
    }

    return (

        <section className="pagina">

            <h1>Novo atendimento</h1>

            <div className="paciente-card">

                <label>Paciente selecionado</label>

                <h2>{paciente.nome}</h2>

            </div>

            {registro ? (

                <div className="mensagem-sucesso">

                    <h3>Atendimento registrado!</h3>

                    <p>Status: {registro.status}</p>

                    <p>
                        Salvo localmente.
                        Aguardando sincronização.
                    </p>

                    <br />

                    <RegistrosAtendimento
                        atendimentoId={registro.id}
                        onFinalizar={setRegistro}
                    />

                    <button onClick={voltar}>
                        Voltar aos pacientes
                    </button>

                </div>

            ) : (

                <form onSubmit={salvar}>

                    <div className="abas">

                        {Object.keys(campos).map(item => (

                            <button
                                type="button"
                                key={item}
                                className={
                                    aba === item ? 'ativa' : ''
                                }
                                onClick={() => setAba(item)}
                            >
                                {item}
                            </button>

                        ))}

                    </div>

                    <div className="form-grid">

                        {campos[aba].map(
                            ([campo, titulo, tipo]) => (

                                <div className="campo" key={campo}>

                                    <label htmlFor={campo}>
                                        {titulo}
                                    </label>

                                    {campo === 'protocolo_triagem' ? (

                                        <select
                                            id={campo}
                                            value={dados[campo] ?? ''}
                                            onChange={e =>
                                                atualizar(campo, e.target.value)
                                            }
                                        >
                                            <option value="">
                                                Não informado
                                            </option>

                                            <option value="MANCHESTER">
                                                Manchester
                                            </option>

                                            <option value="START">
                                                START
                                            </option>
                                        </select>

                                    ) : campo === 'classificacao_triagem' ? (

                                        <select
                                            id={campo}
                                            value={dados[campo] ?? ''}
                                            disabled={!dados.protocolo_triagem}
                                            onChange={e =>
                                                atualizar(campo, e.target.value)
                                            }
                                        >
                                            <option value="">
                                                Não informado
                                            </option>

                                            {(protocolos[
                                                dados.protocolo_triagem
                                            ] || []).map(item => (
                                                <option
                                                    key={item}
                                                    value={item}
                                                >
                                                    {item}
                                                </option>
                                            ))}
                                        </select>

                                    ) : tipo === 'textarea' ? (

                                        <textarea
                                            id={campo}
                                            rows={5}
                                            value={dados[campo] ?? ''}
                                            onChange={e =>
                                                atualizar(
                                                    campo,
                                                    e.target.value
                                                )
                                            }
                                        />

                                    ) : (

                                        <input
                                            id={campo}
                                            type={tipo || 'text'}
                                            {...(limites[campo] || {})}
                                            required={campo === 'equipe'}
                                            value={dados[campo] ?? ''}
                                            onChange={e =>
                                                atualizar(
                                                    campo,
                                                    e.target.value
                                                )
                                            }
                                        />

                                    )}

                                </div>
                            )
                        )}

                    </div>

                    {erro && (

                        <div
                            className="mensagem-erro"
                            role="alert"
                        >
                            {erro}
                        </div>

                    )}

                    <button
                        type="submit"
                        disabled={salvando}
                    >
                        {salvando
                            ? 'Salvando...'
                            : 'Salvar atendimento'}
                    </button>

                </form>
            )}

        </section>
    )
}
