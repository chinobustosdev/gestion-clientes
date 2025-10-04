export interface Client {
  id: string;
  nombre_apellido: string;
  dni: string;
  telefono: string;
  created_at: string;
  eventos?: Evento[];
}

export interface Evento {
  id: string;
  cliente_id: string;
  fecha_evento: string;
  monto_pago: number;
  tipo_evento: string;
  calendario_event_id?: string;
  created_at: string;
}

export interface FormData {
  nombre_apellido: string;
  dni: string;
  telefono: string;
  monto_pago: string;
  fecha_evento: string;
  tipo_evento: string;
}