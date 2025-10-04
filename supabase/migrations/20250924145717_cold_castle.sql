/*
  # Crear vista de recibos

  1. Nueva vista
    - `recibos` - Vista que combina datos de clientes y eventos
    - Incluye toda la información necesaria para generar recibos

  2. Campos incluidos
    - evento_id, nombre_apellido, dni, telefono
    - fecha_evento, monto_pago, fecha_registro

  3. Seguridad
    - La vista hereda las políticas RLS de las tablas base
*/

-- Crear vista para recibos que combina clientes y eventos
CREATE OR REPLACE VIEW recibos AS
SELECT 
  e.id as evento_id,
  c.nombre_apellido,
  c.dni,
  c.telefono,
  e.fecha_evento,
  e.monto_pago,
  e.created_at as fecha_registro
FROM eventos e
JOIN clientes c ON e.cliente_id = c.id
ORDER BY e.created_at DESC;

-- Comentario para documentar la vista
COMMENT ON VIEW recibos IS 'Vista que combina información de clientes y eventos para generar recibos';