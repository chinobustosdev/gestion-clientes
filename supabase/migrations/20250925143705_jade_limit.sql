/*
  # Agregar nuevos tipos de evento

  1. Cambios en la base de datos
    - Actualizar constraint para incluir 'cumpleanos' y 'fiesta_egresados'
    - Mantener compatibilidad con tipos existentes

  2. Nuevos tipos agregados
    - cumpleanos: Para celebraciones de cumpleaños
    - fiesta_egresados: Para fiestas de graduación/egresados
*/

-- Eliminar el constraint existente
ALTER TABLE eventos DROP CONSTRAINT IF EXISTS eventos_tipo_evento_check;

-- Agregar el nuevo constraint con los tipos adicionales
ALTER TABLE eventos ADD CONSTRAINT eventos_tipo_evento_check 
  CHECK (tipo_evento = ANY (ARRAY['casamiento'::text, 'fiesta_15'::text, 'cumpleanos'::text, 'fiesta_egresados'::text, 'otro'::text]));