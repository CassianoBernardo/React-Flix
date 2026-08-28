import './App.css'
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import Home from './pages/home'
import Detalhes from './pages/detalhes'

function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/detalhes/:imdbID" element={<Detalhes />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HashRouter>
  )
}

export default App
