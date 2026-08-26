import './App.css'
import { useState } from 'react'
import axios from 'axios'

function App() {
  const chave = import.meta.env.VITE_API_KEY
  const [busca, setBusca] = useState('')
  const [filmes, setFilmes] = useState<any[]>([])
  const [filmeSelecionado, setFilmeSelecionado] = useState<any | null>(null)
  const [favoritos, setFavoritos] = useState<string[]>([])

  const limparSelecao = () => {
    setFilmeSelecionado(null)
  }

  const buscarFilmes = async (termo = busca) => {
    const texto = termo.trim()

    if (!texto || !chave) {
      setFilmes([])
      limparSelecao()
      return
    }

    try {
      const resposta = await axios.get('https://www.omdbapi.com/', {
        params: {
          apikey: chave,
          s: texto,
        },
      })

      setFilmes(resposta.data.Search || [])
      limparSelecao()
    } catch (error) {
      console.error('Erro ao buscar filmes:', error)
      setFilmes([])
      limparSelecao()
    }
  }

  const buscarDetalhesDoFilme = async (imdbID: string) => {
    if (!chave) return

    try {
      const resposta = await axios.get('https://www.omdbapi.com/', {
        params: {
          apikey: chave,
          i: imdbID,
        },
      })

      setFilmeSelecionado(resposta.data)
    } catch (error) {
      console.error('Erro ao buscar detalhes do filme:', error)
      limparSelecao()
    }
  }

  const alternarFavorito = (imdbID: string) => {
    setFavoritos((favoritosAtuais) => {
      if (favoritosAtuais.includes(imdbID)) {
        return favoritosAtuais.filter((id) => id !== imdbID)
      }

      return [...favoritosAtuais, imdbID]
    })
  }

  const ehFavorito = filmeSelecionado ? favoritos.includes(filmeSelecionado.imdbID) : false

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

      {filmeSelecionado ? (
        <section className="movie-detail">
          <button
            className={`favorite-icon ${ehFavorito ? 'favorited' : ''}`}
            type="button"
            onClick={() => alternarFavorito(filmeSelecionado.imdbID)}
            aria-label={ehFavorito ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
            title={ehFavorito ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
          >
            {ehFavorito ? '★' : '☆'}
          </button>

          <div className="movie-detail-content">
            <img
              className="movie-detail-poster"
              src={filmeSelecionado.Poster}
              alt={filmeSelecionado.Title}
            />

            <div className="movie-detail-info">
              <h2>{filmeSelecionado.Title}</h2>

              <p>
                <strong>Ano:</strong> {filmeSelecionado.Year}
              </p>
              <p>
                <strong>Gênero:</strong> {filmeSelecionado.Genre}
              </p>
              <p>
                <strong>Diretor:</strong> {filmeSelecionado.Director}
              </p>
              <p>
                <strong>Sinopse:</strong> {filmeSelecionado.Plot}
              </p>

              <div className="detail-actions">
                <button className="secondary-button" type="button" onClick={limparSelecao}>
                  Voltar
                </button>
              </div>
            </div>
          </div>
        </section>
      ) : (
        <section className="movie-grid">
          {filmes.map((filme) => (
            <button
              className="movie-card"
              type="button"
              key={filme.imdbID}
              onClick={() => buscarDetalhesDoFilme(filme.imdbID)}
            >
              <img className="movie-poster" src={filme.Poster} alt={filme.Title} />
              <h2 className="movie-title">{filme.Title}</h2>
            </button>
          ))}
        </section>
      )}
    </div>
  )
}

export default App
