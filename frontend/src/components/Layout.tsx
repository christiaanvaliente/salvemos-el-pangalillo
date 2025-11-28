import { Outlet, Link } from 'react-router-dom'

export default function Layout() {
  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-primary-700 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center space-x-8">
              <Link to="/" className="text-xl font-bold">
                Cerro Pangalillo
              </Link>
              <div className="hidden md:flex space-x-4">
                <Link to="/dashboard" className="hover:text-primary-200 transition">
                  Dashboard
                </Link>
                <Link to="/biodiversidad" className="hover:text-primary-200 transition">
                  Biodiversidad
                </Link>
                <Link to="/microclimas" className="hover:text-primary-200 transition">
                  Microclimas
                </Link>
                <Link to="/rutas" className="hover:text-primary-200 transition">
                  Rutas
                </Link>
                <Link to="/contenido" className="hover:text-primary-200 transition">
                  Contenido
                </Link>
              </div>
            </div>
            <div className="flex items-center">
              <Link
                to="/registro-visita"
                className="bg-white text-primary-700 px-4 py-2 rounded-lg font-semibold hover:bg-primary-50 transition"
              >
                Registrar Visita
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Outlet />
      </main>

      <footer className="bg-gray-800 text-white mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <h3 className="text-lg font-semibold mb-4">Cerro Pangalillo</h3>
              <p className="text-gray-400">
                Plataforma para promover el valor medioambiental, cultural e histórico del Cerro Pangalillo.
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4">Enlaces</h3>
              <ul className="space-y-2 text-gray-400">
                <li><Link to="/dashboard" className="hover:text-white">Dashboard</Link></li>
                <li><Link to="/biodiversidad" className="hover:text-white">Biodiversidad</Link></li>
                <li><Link to="/microclimas" className="hover:text-white">Microclimas</Link></li>
                <li><Link to="/rutas" className="hover:text-white">Rutas</Link></li>
                <li><Link to="/contenido" className="hover:text-white">Contenido</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4">Contacto</h3>
              <p className="text-gray-400">
                Para más información sobre el proyecto, contáctanos.
              </p>
            </div>
          </div>
          <div className="border-t border-gray-700 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; {new Date().getFullYear()} Cerro Pangalillo. Todos los derechos reservados.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
