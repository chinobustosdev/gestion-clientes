/*
  # Agregar datos de ejemplo (opcional)

  1. Datos de prueba
    - Algunos clientes de ejemplo
    - Eventos asociados
    
  2. Notas
    - Estos datos son opcionales y solo para testing
    - Puedes eliminar esta migración si no quieres datos de ejemplo
*/

-- Insertar algunos clientes de ejemplo (opcional - para testing)
INSERT INTO clientes (nombre_apellido, dni, telefono) VALUES
  ('Juan Pérez', '12345678', '(011) 1234-5678'),
  ('María González', '87654321', '(011) 8765-4321'),
  ('Carlos Rodríguez', '11223344', '(011) 1122-3344')
ON CONFLICT (dni) DO NOTHING;

-- Insertar algunos eventos de ejemplo
INSERT INTO eventos (cliente_id, fecha_evento, monto_pago) 
SELECT 
  c.id,
  CURRENT_DATE + INTERVAL '7 days',
  15000.00
FROM clientes c 
WHERE c.dni = '12345678'
ON CONFLICT (fecha_evento) DO NOTHING;

INSERT INTO eventos (cliente_id, fecha_evento, monto_pago) 
SELECT 
  c.id,
  CURRENT_DATE + INTERVAL '14 days',
  25000.00
FROM clientes c 
WHERE c.dni = '87654321'
ON CONFLICT (fecha_evento) DO NOTHING;