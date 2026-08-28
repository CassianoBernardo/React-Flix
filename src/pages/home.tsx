import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'

type FilmeResumo = {
  imdbID: string
  Title: string
  Poster: string
}

type HomeCache = {
  busca: string
  filmes: FilmeResumo[]
  status: string
}

const HOME_CACHE_KEY = 'react-flix:home-cache'

function carregarCacheHome() {
  if (typeof window === 'undefined') {
    return null
  }

  try {
    const cache = window.sessionStorage.getItem(HOME_CACHE_KEY)
    return cache ? (JSON.parse(cache) as HomeCache) : null
  } catch {
    return null
  }
}

function Home() {
  const navigate = useNavigate()
  const chave = import.meta.env.VITE_API_KEY
  const [busca, setBusca] = useState('')
  const [filmes, setFilmes] = useState<FilmeResumo[]>([])
  const [carregando, setCarregando] = useState(false)
  const [status, setStatus] = useState('')

  useEffect(() => {
    const cache = carregarCacheHome()

    if (!cache) {
      return
    }

    setBusca(cache.busca)
    setFilmes(cache.filmes)
    setStatus(cache.status)
  }, [])

  const salvarCacheHome = (proximaBusca: string, proximoFilmes: FilmeResumo[], proximoStatus: string) => {
    window.sessionStorage.setItem(
      HOME_CACHE_KEY,
      JSON.stringify({
        busca: proximaBusca,
        filmes: proximoFilmes,
        status: proximoStatus,
      }),
    )
  }

  const buscarFilmes = async (termo = busca) => {
    const texto = termo.trim()
    setStatus('')

    if (!texto) {
      setFilmes([])
      setCarregando(false)
      salvarCacheHome('', [], '')
      return
    }

    if (!chave) {
      setFilmes([])
      setCarregando(false)
      setStatus('Defina a variável VITE_API_KEY para buscar filmes.')
      salvarCacheHome(texto, [], 'Defina a variável VITE_API_KEY para buscar filmes.')
      return
    }

    try {
      setCarregando(true)
      const resposta = await axios.get('https://www.omdbapi.com/', {
        params: {
          apikey: chave,
          s: texto,
        },
      })

      setFilmes(resposta.data.Search || [])
      const proximoStatus = resposta.data.Search?.length ? '' : 'Nenhum filme encontrado para essa busca.'
      setStatus(proximoStatus)
      salvarCacheHome(texto, resposta.data.Search || [], proximoStatus)
    } catch (error) {
      console.error('Erro ao buscar filmes:', error)
      setFilmes([])
      setStatus('Erro ao buscar filmes. Tente novamente.')
      salvarCacheHome(texto, [], 'Erro ao buscar filmes. Tente novamente.')
    } finally {
      setCarregando(false)
    }
  }

  return (
    <div className="app-shell">
      <form
        className="search-form"
        onSubmit={(event) => {
          event.preventDefault()
          buscarFilmes()
        }}
      >
        <input
          className="search-input"
          type="text"
          value={busca}
          onChange={(event) => setBusca(event.target.value)}
          placeholder="Digite o nome do filme"
        />

        <button className="primary-button" type="submit">
          Buscar Filmes
        </button>
      </form>

      <section className="movie-grid">
        {carregando ? (
          <p className="movie-detail-info">Buscando filmes...</p>
        ) : filmes.length ? (
          filmes.map((filme) => (
            <button
              className="movie-card"
              type="button"
              key={filme.imdbID}
              onClick={() => navigate(`/detalhes/${filme.imdbID}`)}
            >
              <img className="movie-poster" src={filme.Poster} alt={filme.Title} />
              <h2 className="movie-title">{filme.Title}</h2>
            </button>
          ))
        ) : status ? (
          <p className="movie-detail-info">{status}</p>
        ) : null}
      </section>
    </div>
  )
}

export default Home