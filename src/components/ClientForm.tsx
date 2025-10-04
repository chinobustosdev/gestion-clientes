import React, { useState } from 'react';
import { User, Phone, CreditCard, Calendar, Save, Heart } from 'lucide-react';
import { FormData } from '../types/client';
import { calendarService } from '../lib/googleCalendar';
import { useClients } from '../hooks/useClients';
import { CustomCalendar } from './CustomCalendar';
import toast from 'react-hot-toast';

interface ClientFormProps {
  onSubmit: (data: FormData) => Promise<void>;
  loading: boolean;
  checkDateExists: (fecha: string) => Promise<boolean>;
}

export const ClientForm: React.FC<ClientFormProps> = ({ onSubmit, loading, checkDateExists }) => {
  const { clients } = useClients();
  const [formData, setFormData] = useState<FormData>({
    nombre_apellido: '',
    dni: '',
    telefono: '',
    monto_pago: '',
    fecha_evento: '',
    tipo_evento: ''
  });

  const [errors, setErrors] = useState<Partial<FormData>>({});
  const [checkingDate, setCheckingDate] = useState(false);
  const [showCalendar, setShowCalendar] = useState(false);

  // Obtener todas las fechas ocupadas
  const occupiedDates = React.useMemo(() => {
    const dates = new Set<string>();
    clients.forEach(client => {
      client.eventos?.forEach(evento => {
        // Cada fecha es completa: YYYY-MM-DD (día, mes, año específicos)
        dates.add(evento.fecha_evento);
      });
    });
    return dates;
  }, [clients]);

  // Generar CSS dinámico para marcar fechas ocupadas
  React.useEffect(() => {
    const styleId = 'occupied-dates-style';
    let existingStyle = document.getElementById(styleId);
    
    if (existingStyle) {
      existingStyle.remove();
    }

    if (occupiedDates.size > 0) {
      const style = document.createElement('style');
      style.id = styleId;
      
      let css = '';
      occupiedDates.forEach(date => {
        const dateObj = new Date(date + 'T12:00:00');
        const day = dateObj.getDate();
        css += `
          input[type="date"]::-webkit-calendar-picker-indicator ~ div[data-date="${date}"]::after,
          input[type="date"] option[value="${date}"]::after {
            content: '';
            position: absolute;
            top: 2px;
            right: 2px;
            width: 8px;
            height: 8px;
            background-color: #dc2626;
            border-radius: 50%;
            z-index: 10;
          }
        `;
      });
      
      style.textContent = css;
      document.head.appendChild(style);
    }

    return () => {
      const styleToRemove = document.getElementById(styleId);
      if (styleToRemove) {
        styleToRemove.remove();
      }
    };
  }, [occupiedDates]);

  const validateForm = (): boolean => {
    const newErrors: Partial<FormData> = {};

    if (!formData.nombre_apellido.trim()) {
      newErrors.nombre_apellido = 'El nombre y apellido son requeridos';
    }

    if (!formData.dni.trim()) {
      newErrors.dni = 'El DNI es requerido';
    } else if (!/^\d{7,8}$/.test(formData.dni.trim())) {
      newErrors.dni = 'El DNI debe tener entre 7 y 8 dígitos';
    }

    if (!formData.telefono.trim()) {
      newErrors.telefono = 'El teléfono es requerido';
    } else if (!/^[\d\s\-\+\(\)]+$/.test(formData.telefono.trim())) {
      newErrors.telefono = 'Formato de teléfono inválido';
    }

    if (!formData.monto_pago.trim()) {
      newErrors.monto_pago = 'El monto es requerido';
    } else if (isNaN(Number(formData.monto_pago)) || Number(formData.monto_pago) <= 0) {
      newErrors.monto_pago = 'El monto debe ser un número válido mayor a 0';
    }

    if (!formData.tipo_evento) {
      newErrors.tipo_evento = 'El tipo de evento es requerido';
    }

    if (!formData.fecha_evento) {
      newErrors.fecha_evento = 'La fecha del evento es requerida';
    } else {
      const selectedDate = new Date(formData.fecha_evento);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      if (selectedDate < today) {
        newErrors.fecha_evento = 'La fecha del evento no puede ser anterior a hoy';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleDateChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Limpiar error del campo cuando el usuario empieza a escribir
    if (errors[name as keyof FormData]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }

    // Validar fecha en tiempo real si hay una fecha seleccionada
    if (value && name === 'fecha_evento') {
      setCheckingDate(true);
      try {
        const dateExists = await checkDateExists(value);
        if (dateExists) {
          setErrors(prev => ({ 
            ...prev, 
            fecha_evento: 'Esta fecha no está disponible. Ya existe un evento programado.' 
          }));
        }
      } catch (error) {
        console.error('Error checking date:', error);
      } finally {
        setCheckingDate(false);
      }
    }
  };
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      toast.error('Por favor, corrige los errores del formulario');
      return;
    }

    try {
      await onSubmit(formData);
      
      // Resetear formulario
      setFormData({
        nombre_apellido: '',
        dni: '',
        telefono: '',
        monto_pago: '',
        fecha_evento: '',
        tipo_evento: ''
      });
      setErrors({});
      
    } catch (error) {
      console.error('Error al procesar el formulario:', error);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Limpiar error del campo cuando el usuario empieza a escribir
    if (errors[name as keyof FormData]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl p-8 max-w-2xl mx-auto">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-gray-900 mb-2">Registro de Cliente</h2>
        <p className="text-gray-600">Complete los datos del cliente y el evento</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <User className="inline w-4 h-4 mr-2" />
              Nombre y Apellido
            </label>
            <input
              type="text"
              name="nombre_apellido"
              value={formData.nombre_apellido}
              onChange={handleChange}
              className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors ${
                errors.nombre_apellido ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="Ej: Juan Pérez"
            />
            {errors.nombre_apellido && (
              <p className="mt-1 text-sm text-red-600">{errors.nombre_apellido}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              DNI
            </label>
            <input
              type="text"
              name="dni"
              value={formData.dni}
              onChange={handleChange}
              className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors ${
                errors.dni ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="12345678"
              maxLength={8}
            />
            {errors.dni && (
              <p className="mt-1 text-sm text-red-600">{errors.dni}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Phone className="inline w-4 h-4 mr-2" />
              Teléfono
            </label>
            <input
              type="tel"
              name="telefono"
              value={formData.telefono}
              onChange={handleChange}
              className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors ${
                errors.telefono ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="Ej: +54 9 11 1234-5678"
            />
            {errors.telefono && (
              <p className="mt-1 text-sm text-red-600">{errors.telefono}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <CreditCard className="inline w-4 h-4 mr-2" />
              Monto del Pago
            </label>
            <input
              type="number"
              name="monto_pago"
              value={formData.monto_pago}
              onChange={handleChange}
              className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors ${
                errors.monto_pago ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="0.00"
              min="0"
              step="0.01"
            />
            {errors.monto_pago && (
              <p className="mt-1 text-sm text-red-600">{errors.monto_pago}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Heart className="inline w-4 h-4 mr-2" />
              Tipo de Evento
            </label>
            <select
              name="tipo_evento"
              value={formData.tipo_evento}
              onChange={(e) => setFormData(prev => ({ ...prev, tipo_evento: e.target.value }))}
              className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors ${
                errors.tipo_evento ? 'border-red-500' : 'border-gray-300'
              }`}
            >
              <option value="">Seleccionar tipo de evento</option>
              <option value="casamiento">Casamiento</option>
              <option value="fiesta_15">Fiesta de 15</option>
              <option value="cumpleanos">Cumpleaños</option>
              <option value="fiesta_egresados">Fiesta de Egresados</option>
              <option value="otro">Otro</option>
            </select>
            {errors.tipo_evento && (
              <p className="mt-1 text-sm text-red-600">{errors.tipo_evento}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Calendar className="inline w-4 h-4 mr-2" />
              Fecha del Evento
              {checkingDate && (
                <span className="ml-2 text-xs text-red-600">
                  • = Fecha ocupada
                </span>
              )}
            </label>
            <button
              type="button"
              onClick={() => setShowCalendar(true)}
              className={`w-full px-4 py-3 border rounded-lg text-left flex items-center justify-between transition-colors ${
                errors.fecha_evento ? 'border-red-500' : 'border-gray-300'
              } hover:border-blue-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
            >
              <span className={formData.fecha_evento ? 'text-gray-900' : 'text-gray-500'}>
                {formData.fecha_evento 
                  ? new Date(formData.fecha_evento + 'T12:00:00').toLocaleDateString('es-ES', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })
                  : 'Seleccionar fecha del evento'
                }
              </span>
              <Calendar className="w-5 h-5 text-gray-400" />
            </button>
            {errors.fecha_evento && (
              <p className="mt-1 text-sm text-red-600">{errors.fecha_evento}</p>
            )}
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-4 px-6 rounded-xl hover:from-blue-700 hover:to-indigo-700 focus:ring-4 focus:ring-blue-300 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 font-semibold flex items-center justify-center shadow-lg hover:shadow-xl transform hover:scale-[1.02] active:scale-[0.98]"
        >
          {loading ? (
            <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent mr-3"></div>
          ) : (
            <Save className="w-5 h-5 mr-3" />
          )}
          {loading ? 'Procesando...' : 'Registrar Cliente'}
        </button>
      </form>
      
      {/* Custom Calendar Modal */}
      {showCalendar && (
        <CustomCalendar
          selectedDate={formData.fecha_evento}
          onDateSelect={(date) => {
            setFormData(prev => ({ ...prev, fecha_evento: date }));
            handleDateChange({ target: { name: 'fecha_evento', value: date } } as any);
          }}
          onClose={() => setShowCalendar(false)}
          occupiedDates={occupiedDates}
          minDate={new Date().toISOString().split('T')[0]}
        />
      )}
    </div>
  );
};