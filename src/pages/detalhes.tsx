import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import axios from 'axios'

type FilmeDetalhe = {
  imdbID: string
  Title: string
  Year: string
  Genre: string
  Director: string
  Plot: string
  Poster: string
}

const FAVORITOS_STORAGE_KEY = 'react-flix:favoritos'

function carregarFavoritos() {
  if (typeof window === 'undefined') {
    return [] as string[]
  }

  try {
    const favoritosSalvos = window.localStorage.getItem(FAVORITOS_STORAGE_KEY)
    return favoritosSalvos ? (JSON.parse(favoritosSalvos) as string[]) : []
  } catch {
    return [] as string[]
  }
}

function Detalhes() {
  const navigate = useNavigate()
  const { imdbID } = useParams()
  const chave = import.meta.env.VITE_API_KEY
  const [filme, setFilme] = useState<FilmeDetalhe | null>(null)
  const [carregando, setCarregando] = useState(true)
  const [mensagemErro, setMensagemErro] = useState('')
  const [favorito, setFavorito] = useState(false)

  useEffect(() => {
    if (imdbID) {
      setFavorito(carregarFavoritos().includes(imdbID))
    }

    const buscarDetalhes = async () => {
      setCarregando(true)
      setMensagemErro('')

      if (!chave || !imdbID) {
        setFilme(null)
        setMensagemErro(!chave ? 'Defina a variável VITE_API_KEY para ver os detalhes.' : 'Filme inválido.')
        setCarregando(false)
        return
      }

      try {
        const resposta = await axios.get('https://www.omdbapi.com/', {
          params: {
            apikey: chave,
            i: imdbID,
          },
        })

        if (resposta.data.Response === 'False') {
          setFilme(null)
          setMensagemErro('Detalhes do filme não encontrados.')
          return
        }

        setFilme(resposta.data)
      } catch (error) {
        console.error('Erro ao buscar detalhes do filme:', error)
        setFilme(null)
        setMensagemErro('Erro ao carregar os detalhes do filme.')
      } finally {
        setCarregando(false)
      }
    }

    buscarDetalhes()
  }, [chave, imdbID])

  const alternarFavorito = () => {
    if (!imdbID) {
      return
    }

    const favoritosAtuais = carregarFavoritos()
    const novosFavoritos = favoritosAtuais.includes(imdbID)
      ? favoritosAtuais.filter((id) => id !== imdbID)
      : [...favoritosAtuais, imdbID]

    window.localStorage.setItem(FAVORITOS_STORAGE_KEY, JSON.stringify(novosFavoritos))
    setFavorito(novosFavoritos.includes(imdbID))
  }

  const voltarParaAnterior = () => {
    if (window.history.length > 1) {
      navigate(-1)
      return
    }

    navigate('/')
  }

  return (
    <div className="app-shell">
      {carregando ? (
        <section className="movie-detail">
          <p className="movie-detail-info">Carregando detalhes do filme...</p>
        </section>
      ) : filme ? (
        <section className="movie-detail">
          <button
            className={`favorite-icon ${favorito ? 'favorited' : ''}`}
            type="button"
            onClick={alternarFavorito}
            aria-label={favorito ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
            title={favorito ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
          >
            {favorito ? '★' : '☆'}
          </button>

          <div className="movie-detail-content">
            <img className="movie-detail-poster" src={filme.Poster} alt={filme.Title} />

            <div className="movie-detail-info">
              <h2>{filme.Title}</h2>

              <p>
                <strong>Ano:</strong> {filme.Year}
              </p>
              <p>
                <strong>Gênero:</strong> {filme.Genre}
              </p>
              <p>
                <strong>Diretor:</strong> {filme.Director}
              </p>
              <p>
                <strong>Sinopse:</strong> {filme.Plot}
              </p>

              <div className="detail-actions">
                <button className="secondary-button" type="button" onClick={voltarParaAnterior}>
                  Voltar
                </button>
              </div>
            </div>
          </div>
        </section>
      ) : (
        <section className="movie-detail">
          <p className="movie-detail-info">{mensagemErro || 'Não foi possível carregar este filme.'}</p>
          <div className="detail-actions">
            <button className="secondary-button" type="button" onClick={voltarParaAnterior}>
              Voltar para a busca
            </button>
          </div>
        </section>
      )}
    </div>
  )
}

export default Detalhes