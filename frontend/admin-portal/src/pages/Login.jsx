import { useState } from 'react'

import {
    Navigate,
    useNavigate
} from 'react-router-dom'

import { useAuth } from '../contexts/AuthContext'

export default function Login() {

    const { entrar, autenticado } = useAuth()

    const navigate = useNavigate()

    const [tipo, setTipo] = useState('SOCORRISTA')
    const [registro, setRegistro] = useState('')
    const [uf, setUf] = useState('RS')
    const [senha, setSenha] = useState('')
    const [erro, setErro] = useState('')
    const [carregando, setCarregando] = useState(false)

    async function enviar(evento) {

        evento.preventDefault()

        if (carregando) return

        setCarregando(true)
        setErro('')

        try {

            await entrar({

                tipo_registro: tipo,

                numero_registro: registro.trim(),

                uf: tipo === 'SOCORRISTA'
                    ? ''
                    : uf.toUpperCase(),

                senha
            })

            setSenha('')

            navigate('/', { replace: true })

        } catch (erro) {

            setErro(
                erro.response?.status === 401 ||
                erro.response?.status === 403
                    ? 'Credenciais invalidas.'
                    : 'Nao foi possivel realizar o login administrativo.'
            )

        } finally {

            setCarregando(false)
        }
    }

    if (autenticado) {

        return <Navigate to="/" replace />
    }

    return (

        <main className="login-container">

            <section className="login-card">

                <div className="marca-login">

                    <div className="logo">+</div>

                    <h1>MedicalField</h1>

                    <p>Painel administrativo</p>

                </div>

                <form onSubmit={enviar}>

                    <div className="campo">

                        <label htmlFor="tipo">
                            Tipo de registro
                        </label>

                        <select
                            id="tipo"
                            value={tipo}
                            onChange={e => setTipo(e.target.value)}
                        >

                            <option value="SOCORRISTA">
                                Socorrista
                            </option>

                            <option value="CRM">CRM</option>

                            <option value="COREN">COREN</option>

                        </select>

                    </div>

                    <div className="campo">

                        <label htmlFor="registro">
                            Número de registro
                        </label>

                        <input
                            id="registro"
                            value={registro}
                            autoComplete="username"
                            onChange={e =>
                                setRegistro(e.target.value)
                            }
                            required
                        />

                    </div>

                    {tipo !== 'SOCORRISTA' && (

                        <div className="campo">

                            <label htmlFor="uf">UF</label>

                            <input
                                id="uf"
                                value={uf}
                                maxLength={2}
                                onChange={e =>
                                    setUf(e.target.value)
                                }
                                required
                            />

                        </div>

                    )}

                    <div className="campo">

                        <label htmlFor="senha">Senha</label>

                        <input
                            id="senha"
                            type="password"
                            value={senha}
                            autoComplete="current-password"
                            onChange={e =>
                                setSenha(e.target.value)
                            }
                            required
                        />

                    </div>

                    {erro && (

                        <div className="erro" role="alert">
                            {erro}
                        </div>

                    )}

                    <button
                        className="botao-principal"
                        type="submit"
                        disabled={carregando}
                    >

                        {carregando
                            ? 'Autenticando...'
                            : 'Entrar'}

                    </button>

                </form>

                <footer>
                    Acesso restrito a administradores
                </footer>

            </section>

        </main>
    )
}
