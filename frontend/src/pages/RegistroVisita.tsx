import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { visitasAPI } from '../services/api'

export default function RegistroVisita() {
  const [formData, setFormData] = useState({
    nombreCompleto: '',
    email: '',
    telefonoEmergencia: '',
    contactoEmergencia: '',
    rangoEdad: '',
    genero: '',
    ciudadOrigen: '',
    paisOrigen: 'Chile',
    numeroVisitantes: 1,
    motivoVisita: '',
    consienteDatos: true,
    consienteMarketing: false,
    aceptaTerminos: false,
  })

  const [registroExitoso, setRegistroExitoso] = useState<{
    id: string
    qrCode: string
  } | null>(null)

  const registrarMutation = useMutation({
    mutationFn: (data: any) => visitasAPI.registrarEntrada(data),
    onSuccess: (response) => {
      setRegistroExitoso(response.data)
      // Resetear formulario
      setFormData({
        nombreCompleto: '',
        email: '',
        telefonoEmergencia: '',
        contactoEmergencia: '',
        rangoEdad: '',
        genero: '',
        ciudadOrigen: '',
        paisOrigen: 'Chile',
        numeroVisitantes: 1,
        motivoVisita: '',
        consienteDatos: true,
        consienteMarketing: false,
        aceptaTerminos: false,
      })
    },
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.aceptaTerminos) {
      alert('Debes aceptar los términos y condiciones')
      return
    }

    registrarMutation.mutate(formData)
  }

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >,
  ) => {
    const { name, value, type } = e.target
    const checked = (e.target as HTMLInputElement).checked

    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  if (registroExitoso) {
    return (
      <div className="max-w-3xl mx-auto space-y-8">
        <div className="bg-green-50 border-2 border-green-500 rounded-lg p-8 text-center">
          <div className="text-6xl mb-4">✅</div>
          <h1 className="text-3xl font-bold text-green-800 mb-4">
            ¡Registro Exitoso!
          </h1>
          <p className="text-lg text-green-700 mb-6">
            Tu visita ha sido registrada correctamente
          </p>

          <div className="bg-white rounded-lg p-6 mb-6">
            <p className="text-gray-600 mb-2">Tu código de visita:</p>
            <p className="text-3xl font-mono font-bold text-gray-900 break-all">
              {registroExitoso.id}
            </p>
            <p className="text-sm text-gray-500 mt-4">
              Guarda este código para registrar tu salida
            </p>
          </div>

          <div className="space-y-4">
            <button
              onClick={() => {
                navigator.clipboard.writeText(registroExitoso.id)
                alert('Código copiado al portapapeles')
              }}
              className="bg-primary-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary-700 transition mr-4"
            >
              📋 Copiar Código
            </button>
            <button
              onClick={() => setRegistroExitoso(null)}
              className="bg-gray-200 text-gray-800 px-6 py-3 rounded-lg font-semibold hover:bg-gray-300 transition"
            >
              Registrar Otra Visita
            </button>
          </div>

          <div className="mt-8 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <p className="text-sm text-yellow-800">
              ⚠️ <strong>Importante:</strong> Cuando termines tu visita, registra tu
              salida usando este código para tu seguridad.
            </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div>
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          Registro de Visita
        </h1>
        <p className="text-xl text-gray-600">
          Registra tu visita para tu seguridad y ayúdanos a conocer mejor a
          nuestros visitantes
        </p>
      </div>

      <div className="bg-white rounded-lg shadow-md p-8">
        <h2 className="text-2xl font-semibold mb-6">Formulario de Registro</h2>

        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
          <p className="text-yellow-800 font-semibold mb-2">
            🔒 Privacidad y Datos
          </p>
          <p className="text-sm text-yellow-700">
            Tus datos personales se usan únicamente para seguridad y emergencias.
            Los datos demográficos (edad, género, origen) son anónimos y se usan
            para analytics. Tus datos personales se eliminarán automáticamente
            después de 30 días (GDPR).
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nombre Completo *
            </label>
            <input
              type="text"
              name="nombreCompleto"
              value={formData.nombreCompleto}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="Tu nombre completo"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Teléfono de Emergencia *
            </label>
            <input
              type="tel"
              name="telefonoEmergencia"
              value={formData.telefonoEmergencia}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="+56 9 XXXX XXXX"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email (opcional)
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="tu@email.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Contacto de Emergencia (opcional)
            </label>
            <input
              type="text"
              name="contactoEmergencia"
              value={formData.contactoEmergencia}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="Nombre y teléfono de contacto"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Rango de Edad (opcional - para estadísticas)
              </label>
              <select
                name="rangoEdad"
                value={formData.rangoEdad}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                <option value="">Seleccionar...</option>
                <option value="menor_18">Menor de 18</option>
                <option value="18_30">18-30 años</option>
                <option value="31_50">31-50 años</option>
                <option value="mayor_50">Mayor de 50</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Género (opcional - para estadísticas)
              </label>
              <select
                name="genero"
                value={formData.genero}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                <option value="">Seleccionar...</option>
                <option value="masculino">Masculino</option>
                <option value="femenino">Femenino</option>
                <option value="otro">Otro</option>
                <option value="prefiero_no_decir">Prefiero no decir</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Ciudad de Origen (opcional)
              </label>
              <input
                type="text"
                name="ciudadOrigen"
                value={formData.ciudadOrigen}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="Tu ciudad"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                País de Origen
              </label>
              <input
                type="text"
                name="paisOrigen"
                value={formData.paisOrigen}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="Chile"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Número de Visitantes
            </label>
            <input
              type="number"
              name="numeroVisitantes"
              value={formData.numeroVisitantes}
              onChange={handleChange}
              min="1"
              max="100"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Motivo de la Visita (opcional)
            </label>
            <textarea
              name="motivoVisita"
              value={formData.motivoVisita}
              onChange={handleChange}
              rows={3}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="Ej: Senderismo, fotografía, educación..."
            />
          </div>

          <div className="space-y-3">
            <div className="flex items-start">
              <input
                type="checkbox"
                name="aceptaTerminos"
                checked={formData.aceptaTerminos}
                onChange={handleChange}
                className="mt-1 mr-2"
                required
              />
              <label className="text-sm text-gray-700">
                Acepto los términos y condiciones y consiento el uso de mis datos
                para seguridad y emergencias *
              </label>
            </div>

            <div className="flex items-start">
              <input
                type="checkbox"
                name="consienteMarketing"
                checked={formData.consienteMarketing}
                onChange={handleChange}
                className="mt-1 mr-2"
              />
              <label className="text-sm text-gray-700">
                Acepto recibir información sobre eventos y programas (opcional)
              </label>
            </div>
          </div>

          <button
            type="submit"
            disabled={registrarMutation.isPending}
            className="w-full bg-primary-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {registrarMutation.isPending ? (
              <span className="flex items-center justify-center">
                <svg
                  className="animate-spin h-5 w-5 mr-3"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                    fill="none"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
                Registrando...
              </span>
            ) : (
              'Registrar Entrada'
            )}
          </button>

          {registrarMutation.isError && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-red-800">
                Error al registrar la visita. Por favor, intenta nuevamente.
              </p>
            </div>
          )}
        </form>
      </div>
    </div>
  )
}
