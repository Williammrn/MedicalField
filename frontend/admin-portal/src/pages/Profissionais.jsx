import { useEffect, useState } from 'react'

import {
    listarProfissionais,
    cadastrarProfissional
} from '../services/admin'

import Paginacao from '../components/Paginacao'

const inicial = {

    nome: '',
    tipo_registro: 'SOCORRISTA',
    numero_registro: '',
    uf: '',
    senha: '',
    perfil: 'SOCORRISTA'
}

export default function Profissionais() {

    const [profissionais, setProfissionais] = useState([])
    const [dados, setDados] = useState(inicial)
    const [mostrar, setMostrar] = useState(false)
    const [salvando, setSalvando] = useState(false)
    const [erro, setErro] = useState('')
    const [mensagem, setMensagem] = useState('')
    const [pagina, setPagina] = useState(1)
    const [total, setTotal] = useState(1)

    async function carregar(numero = 1) {

        try {

            const resultado =
                await listarProfissionais(numero)

            setProfissionais(resultado.dados)
            setPagina(numero)
            setTotal(resultado.totalPaginas)

        } catch {

            setProfissionais([])
            setErro('Não foi possível consultar os profissionais.')
        }
    }

    useEffect(() => {

        carregar()

    }, [])

    function alterar(campo, valor) {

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
        setMensagem('')

        try {

            await cadastrarProfissional({

                ...dados,

                nome: dados.nome.trim(),

                numero_registro:
                    dados.numero_registro.trim(),

                uf: dados.tipo_registro === 'SOCORRISTA'
                    ? ''
                    : dados.uf.toUpperCase()
            })

            setDados(inicial)
            setMostrar(false)

            setMensagem('Profissional cadastrado com sucesso.')

            await carregar()

        } catch {

            setErro('Não foi possível cadastrar o profissional.')

        } finally {

            setSalvando(false)
        }
    }

    return (

        <section>

            <div className="cabecalho-pagina">

                <h1>Profissionais</h1>

                <button onClick={() => setMostrar(!mostrar)}>

                    {mostrar ? 'Cancelar' : 'Novo profissional'}

                </button>

            </div>

            {erro && <div className="erro">{erro}</div>}

            {mensagem && (
                <div className="sucesso">{mensagem}</div>
            )}

            {mostrar && (

                <form className="painel" onSubmit={salvar}>

                    <h2>Cadastrar profissional</h2>

                    <div className="detalhes-grid">

                        <div className="campo">

                            <label htmlFor="nome">Nome completo</label>

                            <input
                                id="nome"
                                value={dados.nome}
                                maxLength={150}
                                onChange={e =>
                                    alterar('nome', e.target.value)
                                }
                                required
                            />

                        </div>

                        <div className="campo">

                            <label htmlFor="tipo">Tipo de registro</label>

                            <select
                                id="tipo"
                                value={dados.tipo_registro}
                                onChange={e =>
                                    alterar('tipo_registro', e.target.value)
                                }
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
                                value={dados.numero_registro}
                                maxLength={30}
                                onChange={e =>
                                    alterar('numero_registro', e.target.value)
                                }
                                required
                            />

                        </div>

                        {dados.tipo_registro !== 'SOCORRISTA' && (

                            <div className="campo">

                                <label htmlFor="uf">UF</label>

                                <input
                                    id="uf"
                                    value={dados.uf}
                                    minLength={2}
                                    maxLength={2}
                                    onChange={e =>
                                        alterar('uf', e.target.value)
                                    }
                                    required
                                />

                            </div>

                        )}

                        <div className="campo">

                            <label htmlFor="senha">Senha inicial</label>

                            <input
                                id="senha"
                                type="password"
                                autoComplete="new-password"
                                minLength={12}
                                value={dados.senha}
                                onChange={e =>
                                    alterar('senha', e.target.value)
                                }
                                required
                            />

                        </div>

                        <div className="campo">

                            <label>Perfil</label>

                            <input value="SOCORRISTA" readOnly />

                        </div>

                    </div>

                    <button disabled={salvando}>

                        {salvando ? 'Salvando...' : 'Cadastrar'}

                    </button>

                </form>

            )}

            <div className="painel tabela-container">

                <table>

                    <thead>

                        <tr>
                            <th>Nome</th>
                            <th>Tipo</th>
                            <th>Registro</th>
                            <th>Perfil</th>
                            <th>Status</th>
                        </tr>

                    </thead>

                    <tbody>

                        {profissionais.map(item => (

                            <tr key={item.id}>

                                <td>{item.nome}</td>
                                <td>{item.tipo_registro}</td>
                                <td>{item.numero_registro}</td>
                                <td>{item.perfil}</td>
                                <td>{item.ativo ? 'Ativo' : 'Inativo'}</td>

                            </tr>

                        ))}

                    </tbody>

                </table>

                <Paginacao
                    pagina={pagina}
                    total={total}
                    onChange={carregar}
                />

            </div>

        </section>
    )
}
