/*
  # Crear tabla de clientes

  1. Nueva tabla
    - `clientes`
      - `id` (uuid, primary key)
      - `nombre_apellido` (text, required)
      - `dni` (varchar(20), unique, required)
      - `telefono` (varchar(20), optional)
      - `created_at` (timestamp with timezone)

  2. Seguridad
    - Habilitar RLS en tabla `clientes`
    - Agregar políticas para operaciones CRUD públicas (para desarrollo)

  3. Índices
    - Índice único en DNI para búsquedas rápidas
    - Índice en created_at para ordenamiento
*/

-- Crear tabla clientes
CREATE TABLE IF NOT EXISTS clientes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre_apellido text NOT NULL,
  dni varchar(20) UNIQUE NOT NULL,
  telefono varchar(20),
  created_at timestamptz DEFAULT now()
);

-- Habilitar Row Level Security
ALTER TABLE clientes ENABLE ROW LEVEL SECURITY;

-- Crear políticas para permitir todas las operaciones (para desarrollo)
-- En producción, estas políticas deberían ser más restrictivas
CREATE POLICY "Permitir lectura pública de clientes"
  ON clientes
  FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Permitir inserción pública de clientes"
  ON clientes
  FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Permitir actualización pública de clientes"
  ON clientes
  FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Permitir eliminación pública de clientes"
  ON clientes
  FOR DELETE
  TO public
  USING (true);

-- Crear índices para mejorar rendimiento
CREATE INDEX IF NOT EXISTS idx_clientes_dni ON clientes(dni);
CREATE INDEX IF NOT EXISTS idx_clientes_created_at ON clientes(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_clientes_nombre ON clientes(nombre_apellido);