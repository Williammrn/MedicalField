import ControleConexao from '../components/ControleConexao'
import { useState } from 'react'

export default function Login({ onLogin }) {

    const [tipo, setTipo] = useState('CRM')
    const [registro, setRegistro] = useState('')
    const [uf, setUf] = useState('RS')
    const [senha, setSenha] = useState('')

    const [erro, setErro] = useState('')
    const [carregando, setCarregando] = useState(false)

    async function entrar(evento) {

        evento.preventDefault()

        setErro('')
        setCarregando(true)

        try {

            const resposta =
                await window.medicalfield.auth.login({

                    tipo_registro: tipo,
                    numero_registro: registro.trim(),
                    uf: tipo === 'SOCORRISTA' ? '' : uf,
                    senha
                })

            if (!resposta.sucesso) {

                setErro(resposta.mensagem)
                return
            }

            setSenha('')
            onLogin(resposta.profissional)

        } catch {

            setErro('Falha na comunicação com o aplicativo')

        } finally {

            setCarregando(false)
        }
    }

    return (

        <main className="container">

            <section className="painel login">

                <div className="logo">+</div>

                <h1>MedicalField</h1>

                <p>Prontuário Médico de Emergência</p>

                <form onSubmit={entrar}>
<ControleConexao />


                    <h2>Acesso profissional</h2>

                    <label>Tipo de registro</label>

                    <select
                        value={tipo}
                        onChange={e => setTipo(e.target.value)}
                    >
                        <option value="CRM">CRM</option>
                        <option value="COREN">COREN</option>
                        <option value="SOCORRISTA">
                            Socorrista
                        </option>
                    </select>

                    <label>Número de registro</label>

                    <input
                        value={registro}
                        onChange={e => setRegistro(e.target.value)}
                        required
                    />

                    {tipo !== 'SOCORRISTA' && (

                        <>
                            <label>UF</label>

                            <input
                                value={uf}
                                maxLength={2}
                                pattern="[A-Z]{2}"
                                onChange={e =>
                                    setUf(e.target.value.toUpperCase())
                                }
                                required
                            />
                        </>
                    )}

                    <label>Senha</label>

                    <input
                        type="password"
                        value={senha}
                        onChange={e => setSenha(e.target.value)}
                        required
                    />

                    {erro && (
                        <div className="mensagem-erro" role="alert">
                            {erro}
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={carregando}
                    >
                        {carregando ? 'Conectando...' : 'Entrar'}
                    </button>

                </form>

                <footer>Protótipo acadêmico</footer>

            </section>

        </main>
    )
}
