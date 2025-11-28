import { Link } from 'react-router-dom'

export default function Home() {
  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <section className="text-center py-16">
        <h1 className="text-5xl font-bold text-gray-900 mb-4">
          Bienvenido al Cerro Pangalillo
        </h1>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-8">
          Descubre la biodiversidad, historia y rutas de este importante sitio natural
        </p>
        <div className="flex gap-4 justify-center">
          <Link
            to="/biodiversidad"
            className="bg-primary-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-primary-700 transition"
          >
            Explorar Biodiversidad
          </Link>
          <Link
            to="/rutas"
            className="bg-white text-primary-600 px-8 py-3 rounded-lg font-semibold border-2 border-primary-600 hover:bg-primary-50 transition"
          >
            Ver Rutas
          </Link>
        </div>
      </section>

      {/* Features Grid */}
      <section className="grid grid-cols-1 md:grid-cols-4 gap-8">
        <Link to="/dashboard" className="bg-white p-6 rounded-lg shadow-md hover:shadow-xl transition">
          <div className="text-4xl mb-4">📊</div>
          <h3 className="text-xl font-semibold mb-2">Dashboard</h3>
          <p className="text-gray-600">
            Vista general de todos los datos científicos
          </p>
        </Link>
        <Link to="/biodiversidad" className="bg-white p-6 rounded-lg shadow-md hover:shadow-xl transition">
          <div className="text-4xl mb-4">🌿</div>
          <h3 className="text-xl font-semibold mb-2">Biodiversidad</h3>
          <p className="text-gray-600">
            Explora la flora y fauna local con datos de iNaturalist
          </p>
        </Link>
        <Link to="/microclimas" className="bg-white p-6 rounded-lg shadow-md hover:shadow-xl transition">
          <div className="text-4xl mb-4">🌡️</div>
          <h3 className="text-xl font-semibold mb-2">Microclimas</h3>
          <p className="text-gray-600">
            Datos medioambientales y condiciones climáticas
          </p>
        </Link>
        <Link to="/rutas" className="bg-white p-6 rounded-lg shadow-md hover:shadow-xl transition">
          <div className="text-4xl mb-4">🥾</div>
          <h3 className="text-xl font-semibold mb-2">Rutas</h3>
          <p className="text-gray-600">
            Descubre senderos y puntos de interés georreferenciados
          </p>
        </Link>
      </section>

      {/* Call to Action */}
      <section className="bg-primary-700 text-white rounded-lg p-8 text-center">
        <h2 className="text-3xl font-bold mb-4">¿Planeas visitarnos?</h2>
        <p className="text-xl mb-6">
          Registra tu visita para tu seguridad y ayúdanos a conocer mejor a nuestros visitantes
        </p>
        <Link
          to="/registro-visita"
          className="inline-block bg-white text-primary-700 px-8 py-3 rounded-lg font-semibold hover:bg-primary-50 transition"
        >
          Registrar Visita
        </Link>
      </section>
    </div>
  )
}
