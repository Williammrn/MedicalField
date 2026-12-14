import { useState } from 'react'

import {
    gerarPDF,
    baixarPDF,
    enviarEmail
} from '../services/admin'

export default function Documentos({ atendimento }) {

    const [documento, setDocumento] = useState(null)
    const [email, setEmail] = useState('')
    const [mensagem, setMensagem] = useState('')
    const [erro, setErro] = useState('')
    const [ocupado, setOcupado] = useState(false)

    async function executar(operacao) {

        if (ocupado) return

        setOcupado(true)
        setErro('')
        setMensagem('')

        try {

            await operacao()

        } catch {

            setErro('Não foi possível concluir a operação.')

        } finally {

            setOcupado(false)
        }
    }

    async function gerar() {

        await executar(async () => {

            const resultado = await gerarPDF(atendimento.id)

            if (!resultado.id) {
                throw new Error('Documento invalido')
            }

            setDocumento(resultado)
            setMensagem('PDF gerado com sucesso.')

        })
    }

    async function download() {

        await executar(async () => {

            await baixarPDF(documento.id)

        })
    }

    async function enviar(evento) {

        evento.preventDefault()

        if (!documento) return

        await executar(async () => {

            const resultado = await enviarEmail(
                documento.id,
                email.trim()
            )

            if (resultado.status !== 'ENVIADO') {
                throw new Error('Envio nao confirmado')
            }

            setMensagem('Documento enviado com sucesso.')
            setEmail('')

        })
    }

    return (

        <div className="painel">

            <h2>Documentos do atendimento</h2>

            {atendimento.status !== 'FINALIZADO' ? (

                <p>
                    Finalize o atendimento antes de gerar o PDF.
                </p>

            ) : (

                <>

                    <div className="acoes">

                        <button
                            disabled={ocupado}
                            onClick={gerar}
                        >
                            Gerar PDF
                        </button>

                        <button
                            disabled={!documento || ocupado}
                            onClick={download}
                        >
                            Baixar PDF
                        </button>

                    </div>

                    <form onSubmit={enviar}>

                        <div className="campo">

                            <label htmlFor="destinatario">
                                E-mail do destinatário autorizado
                            </label>

                            <input
                                id="destinatario"
                                type="email"
                                value={email}
                                onChange={e =>
                                    setEmail(e.target.value)
                                }
                                required
                            />

                        </div>

                        <button
                            disabled={!documento || ocupado}
                            type="submit"
                        >
                            Enviar por e-mail
                        </button>

                    </form>

                </>

            )}

            {ocupado && <p>Processando...</p>}

            {mensagem && (
                <div className="sucesso">{mensagem}</div>
            )}

            {erro && (
                <div className="erro">{erro}</div>
            )}

        </div>
    )
}
