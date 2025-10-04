/*
  # Crear tabla de eventos

  1. Nueva tabla
    - `eventos`
      - `id` (uuid, primary key)
      - `cliente_id` (uuid, foreign key to clientes)
      - `fecha_evento` (date, unique, required)
      - `monto_pago` (numeric(10,2), required)
      - `calendario_event_id` (text, optional - para Google Calendar)
      - `created_at` (timestamp with timezone)

  2. Relaciones
    - Foreign key a tabla clientes con CASCADE DELETE

  3. Seguridad
    - Habilitar RLS en tabla `eventos`
    - Agregar políticas para operaciones CRUD públicas

  4. Restricciones
    - Fecha del evento debe ser única (solo un evento por día)
    - Monto debe ser positivo
*/

-- Crear tabla eventos
CREATE TABLE IF NOT EXISTS eventos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  cliente_id uuid REFERENCES clientes(id) ON DELETE CASCADE,
  fecha_evento date UNIQUE NOT NULL,
  monto_pago numeric(10,2) NOT NULL CHECK (monto_pago > 0),
  calendario_event_id text,
  created_at timestamptz DEFAULT now()
);

-- Habilitar Row Level Security
ALTER TABLE eventos ENABLE ROW LEVEL SECURITY;

-- Crear políticas para permitir todas las operaciones (para desarrollo)
CREATE POLICY "Permitir lectura pública de eventos"
  ON eventos
  FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Permitir inserción pública de eventos"
  ON eventos
  FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Permitir actualización pública de eventos"
  ON eventos
  FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Permitir eliminación pública de eventos"
  ON eventos
  FOR DELETE
  TO public
  USING (true);

-- Crear índices para mejorar rendimiento
CREATE INDEX IF NOT EXISTS idx_eventos_cliente_id ON eventos(cliente_id);
CREATE INDEX IF NOT EXISTS idx_eventos_fecha ON eventos(fecha_evento);
CREATE INDEX IF NOT EXISTS idx_eventos_created_at ON eventos(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_eventos_calendario_id ON eventos(calendario_event_id);