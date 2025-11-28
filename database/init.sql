-- Cerro Pangalillo Database Initialization
-- PostgreSQL with PostGIS extension

-- Enable PostGIS extension
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS postgis_topology;

-- Create Database (ejecutar como superusuario)
-- CREATE DATABASE cerro_pangalillo;

-- ========================================
-- TABLA: biodiversidad
-- ========================================
CREATE TABLE IF NOT EXISTS biodiversidad (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    inaturalist_id INTEGER UNIQUE NOT NULL,
    taxon_id INTEGER NOT NULL,
    scientific_name VARCHAR(255) NOT NULL,
    common_name VARCHAR(255),
    iconic_taxon VARCHAR(100) NOT NULL,
    quality_grade VARCHAR(50) NOT NULL,
    latitude DECIMAL(10, 7) NOT NULL,
    longitude DECIMAL(10, 7) NOT NULL,
    location GEOGRAPHY(Point, 4326),
    observed_on DATE NOT NULL,
    image_url TEXT,
    observer_name VARCHAR(255),
    metadata JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_biodiversidad_taxon ON biodiversidad(taxon_id);
CREATE INDEX idx_biodiversidad_observed ON biodiversidad(observed_on);
CREATE INDEX idx_biodiversidad_location ON biodiversidad USING GIST(location);

-- ========================================
-- TABLA: microclimas
-- ========================================
CREATE TABLE IF NOT EXISTS microclimas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sensor_id VARCHAR(100) NOT NULL,
    sensor_name VARCHAR(255),
    latitude DECIMAL(10, 7) NOT NULL,
    longitude DECIMAL(10, 7) NOT NULL,
    location GEOGRAPHY(Point, 4326),
    elevation FLOAT,
    temperature FLOAT,
    humidity FLOAT,
    pressure FLOAT,
    wind_speed FLOAT,
    wind_direction FLOAT,
    rainfall FLOAT,
    soil_moisture FLOAT,
    soil_temperature FLOAT,
    light_intensity FLOAT,
    uv_index FLOAT,
    recorded_at TIMESTAMP NOT NULL,
    metadata JSONB,
    data_source VARCHAR(50) DEFAULT 'manual',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_microclimas_sensor ON microclimas(sensor_id);
CREATE INDEX idx_microclimas_recorded ON microclimas(recorded_at);
CREATE INDEX idx_microclimas_location ON microclimas USING GIST(location);

-- ========================================
-- TABLA: registro_visitas (SGV)
-- ========================================
CREATE TYPE estado_visita AS ENUM ('en_curso', 'finalizada', 'emergencia');
CREATE TYPE rango_edad AS ENUM ('menor_18', '18_30', '31_50', 'mayor_50');
CREATE TYPE genero AS ENUM ('masculino', 'femenino', 'otro', 'prefiero_no_decir');

CREATE TABLE IF NOT EXISTS registro_visitas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    -- Datos personales (ENCRIPTADOS en producción)
    nombre_completo VARCHAR(255) NOT NULL,
    email VARCHAR(255),
    telefono_emergencia VARCHAR(50) NOT NULL,
    contacto_emergencia VARCHAR(255),
    -- Datos demográficos anónimos
    rango_edad rango_edad,
    genero genero,
    ciudad_origen VARCHAR(255),
    pais_origen VARCHAR(100) DEFAULT 'Chile',
    -- Datos de visita
    estado estado_visita DEFAULT 'en_curso',
    fecha_entrada TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    fecha_salida TIMESTAMP,
    duracion_minutos INTEGER,
    numero_visitantes INTEGER DEFAULT 1,
    motivo_visita TEXT,
    punto_entrada GEOGRAPHY(Point, 4326),
    punto_salida GEOGRAPHY(Point, 4326),
    -- Consentimiento y privacidad
    consiente_datos BOOLEAN DEFAULT TRUE,
    consiente_marketing BOOLEAN DEFAULT FALSE,
    acepta_terminos BOOLEAN DEFAULT TRUE,
    metadata JSONB,
    -- Auto-eliminación GDPR
    eliminar_despues TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_visitas_estado ON registro_visitas(estado);
CREATE INDEX idx_visitas_fecha_entrada ON registro_visitas(fecha_entrada);
CREATE INDEX idx_visitas_eliminar ON registro_visitas(eliminar_despues);

-- ========================================
-- TABLA: contenido (CMS)
-- ========================================
CREATE TYPE tipo_contenido AS ENUM ('historia', 'cuento', 'programa_educativo', 'articulo', 'noticia');
CREATE TYPE estado_contenido AS ENUM ('borrador', 'publicado', 'archivado');

CREATE TABLE IF NOT EXISTS contenido (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tipo tipo_contenido NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    titulo VARCHAR(500) NOT NULL,
    resumen TEXT,
    contenido TEXT NOT NULL,
    imagen_portada TEXT,
    imagenes TEXT[],
    autor VARCHAR(255),
    estado estado_contenido DEFAULT 'borrador',
    fecha_publicacion TIMESTAMP,
    tags TEXT[],
    categorias TEXT[],
    orden INTEGER DEFAULT 0,
    destacado BOOLEAN DEFAULT FALSE,
    vistas INTEGER DEFAULT 0,
    metadata JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_contenido_tipo ON contenido(tipo);
CREATE INDEX idx_contenido_estado ON contenido(estado);
CREATE INDEX idx_contenido_slug ON contenido(slug);

-- ========================================
-- TABLA: rutas
-- ========================================
CREATE TYPE dificultad_ruta AS ENUM ('facil', 'moderada', 'dificil', 'muy_dificil');

CREATE TABLE IF NOT EXISTS rutas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug VARCHAR(255) UNIQUE NOT NULL,
    nombre VARCHAR(500) NOT NULL,
    descripcion TEXT,
    dificultad dificultad_ruta DEFAULT 'moderada',
    distancia_km FLOAT NOT NULL,
    duracion_minutos INTEGER NOT NULL,
    elevacion_ganancia FLOAT,
    elevacion_maxima FLOAT,
    trazado GEOGRAPHY(LineString, 4326),
    puntos JSONB,
    imagen_portada TEXT,
    imagenes TEXT[],
    circular BOOLEAN DEFAULT FALSE,
    publico BOOLEAN DEFAULT TRUE,
    habilitada BOOLEAN DEFAULT TRUE,
    etiquetas TEXT[],
    metadata JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_rutas_slug ON rutas(slug);
CREATE INDEX idx_rutas_trazado ON rutas USING GIST(trazado);

-- ========================================
-- TABLA: puntos_interes
-- ========================================
CREATE TYPE tipo_punto_interes AS ENUM (
    'mirador', 'flora', 'fauna', 'geologico', 'historico',
    'cultural', 'refugio', 'agua', 'peligro', 'informacion'
);

CREATE TABLE IF NOT EXISTS puntos_interes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nombre VARCHAR(500) NOT NULL,
    descripcion TEXT,
    tipo tipo_punto_interes NOT NULL,
    latitud DECIMAL(10, 7) NOT NULL,
    longitud DECIMAL(10, 7) NOT NULL,
    elevacion FLOAT,
    ubicacion GEOGRAPHY(Point, 4326),
    imagen TEXT,
    imagenes TEXT[],
    ruta_id UUID REFERENCES rutas(id) ON DELETE CASCADE,
    metadata JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_poi_tipo ON puntos_interes(tipo);
CREATE INDEX idx_poi_ubicacion ON puntos_interes USING GIST(ubicacion);
CREATE INDEX idx_poi_ruta ON puntos_interes(ruta_id);

-- ========================================
-- TRIGGERS para updated_at
-- ========================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_biodiversidad_updated_at BEFORE UPDATE ON biodiversidad
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_microclimas_updated_at BEFORE UPDATE ON microclimas
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_visitas_updated_at BEFORE UPDATE ON registro_visitas
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_contenido_updated_at BEFORE UPDATE ON contenido
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_rutas_updated_at BEFORE UPDATE ON rutas
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_poi_updated_at BEFORE UPDATE ON puntos_interes
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ========================================
-- DATOS DE EJEMPLO (opcional)
-- ========================================
-- Uncomment para insertar datos de prueba
/*
INSERT INTO contenido (tipo, slug, titulo, contenido, estado, fecha_publicacion)
VALUES
    ('historia', 'historia-cerro-pangalillo', 'Historia del Cerro Pangalillo',
     'El Cerro Pangalillo es un importante sitio natural e histórico...',
     'publicado', CURRENT_TIMESTAMP),
    ('programa_educativo', 'biodiversidad-local', 'Programa de Biodiversidad Local',
     'Programa educativo sobre la flora y fauna del cerro...',
     'publicado', CURRENT_TIMESTAMP);
*/
