/*
  # Agregar campo tipo_evento a la tabla eventos

  1. Cambios en la tabla eventos
    - Agregar columna `tipo_evento` (text)
    - Establecer valores por defecto para registros existentes
    - Agregar índice para mejorar consultas

  2. Seguridad
    - Mantener las políticas RLS existentes
    - No se requieren cambios en las políticas de seguridad
*/

-- Agregar la columna tipo_evento a la tabla eventos
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'eventos' AND column_name = 'tipo_evento'
  ) THEN
    ALTER TABLE eventos ADD COLUMN tipo_evento text DEFAULT 'otro';
  END IF;
END $$;

-- Crear índice para mejorar las consultas por tipo de evento
CREATE INDEX IF NOT EXISTS idx_eventos_tipo_evento ON eventos(tipo_evento);

-- Actualizar registros existentes que no tengan tipo_evento definido
UPDATE eventos 
SET tipo_evento = 'otro' 
WHERE tipo_evento IS NULL;

-- Agregar constraint para validar los valores permitidos
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.check_constraints 
    WHERE constraint_name = 'eventos_tipo_evento_check'
  ) THEN
    ALTER TABLE eventos 
    ADD CONSTRAINT eventos_tipo_evento_check 
    CHECK (tipo_evento IN ('casamiento', 'fiesta_15', 'otro'));
  END IF;
END $$;