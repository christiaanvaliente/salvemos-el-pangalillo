import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Home from './pages/Home'
import Dashboard from './pages/Dashboard'
import Biodiversidad from './pages/Biodiversidad'
import Microclimas from './pages/Microclimas'
import Rutas from './pages/Rutas'
import Contenido from './pages/Contenido'
import RegistroVisita from './pages/RegistroVisita'

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="biodiversidad" element={<Biodiversidad />} />
          <Route path="microclimas" element={<Microclimas />} />
          <Route path="rutas" element={<Rutas />} />
          <Route path="contenido" element={<Contenido />} />
          <Route path="registro-visita" element={<RegistroVisita />} />
        </Route>
      </Routes>
    </Router>
  )
}

export default App
