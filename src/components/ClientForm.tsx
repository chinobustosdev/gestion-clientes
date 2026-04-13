import React, { useState } from 'react';
import { User, Phone, CreditCard, Calendar, Save, Heart, DollarSign } from 'lucide-react';
import { FormData } from '../types/client';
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

  const occupiedDates = React.useMemo(() => {
    const dates = new Set<string>();
    clients.forEach(client => {
      client.eventos?.forEach(evento => {
        dates.add(evento.fecha_evento);
      });
    });
    return dates;
  }, [clients]);

  const validateForm = (): boolean => {
    const newErrors: Partial<FormData> = {};
    if (!formData.nombre_apellido.trim()) newErrors.nombre_apellido = 'El nombre es requerido';
    if (!formData.dni.trim()) {
      newErrors.dni = 'El DNI es requerido';
    } else if (!/^\d{7,8}$/.test(formData.dni.trim())) {
      newErrors.dni = 'Debe tener entre 7 y 8 dígitos';
    }
    if (!formData.telefono.trim()) newErrors.telefono = 'El teléfono es requerido';
    if (!formData.monto_pago.trim() || isNaN(Number(formData.monto_pago))) {
      newErrors.monto_pago = 'Monto inválido';
    }
    if (!formData.tipo_evento) newErrors.tipo_evento = 'Seleccione un tipo';
    if (!formData.fecha_evento) newErrors.fecha_evento = 'La fecha es requerida';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleDateChange = async (value: string) => {
    setFormData(prev => ({ ...prev, fecha_evento: value }));
    if (errors.fecha_evento) setErrors(prev => ({ ...prev, fecha_evento: '' }));

    setCheckingDate(true);
    try {
      const exists = await checkDateExists(value);
      if (exists) {
        setErrors(prev => ({ ...prev, fecha_evento: 'Fecha no disponible' }));
        toast.error('La fecha seleccionada ya está ocupada');
      }
    } finally {
      setCheckingDate(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) {
      toast.error('Revisa los errores en el formulario');
      return;
    }
    await onSubmit(formData);
    setFormData({ nombre_apellido: '', dni: '', telefono: '', monto_pago: '', fecha_evento: '', tipo_evento: '' });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name as keyof FormData]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  // Clases CSS Reutilizables para Glassmorphism
  const inputGlassClass = (hasError: boolean) => `
    w-full px-4 py-3 
    bg-white/5 backdrop-blur-md 
    border ${hasError ? 'border-red-500/50' : 'border-white/10'} 
    rounded-2xl text-white placeholder:text-gray-500
    focus:ring-2 focus:ring-red-500/40 focus:border-red-500/20 outline-none
    transition-all duration-300
  `;

  return (
    <div className="w-full max-w-2xl mx-auto bg-transparent">
      <div className="text-center mb-10">
        <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
          Registro de Evento
        </h2>
        <p className="text-gray-500 mt-2">Ingresa los datos del nuevo cliente</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Nombre y Apellido */}
          <div className="md:col-span-2 space-y-2 group">
            <label className="flex items-center text-sm font-medium text-gray-400 group-focus-within:text-red-400 transition-colors ml-1">
              <User className="w-4 h-4 mr-2" /> Nombre y Apellido
            </label>
            <input
              type="text"
              name="nombre_apellido"
              value={formData.nombre_apellido}
              onChange={handleChange}
              className={inputGlassClass(!!errors.nombre_apellido)}
              placeholder="Juan Pérez"
            />
            {errors.nombre_apellido && <p className="text-xs text-red-400 ml-1">{errors.nombre_apellido}</p>}
          </div>

          {/* DNI */}
          <div className="space-y-2 group">
            <label className="flex items-center text-sm font-medium text-gray-400 group-focus-within:text-red-400 transition-colors ml-1">
              <CreditCard className="w-4 h-4 mr-2" /> DNI
            </label>
            <input
              type="text"
              name="dni"
              maxLength={8}
              value={formData.dni}
              onChange={handleChange}
              className={inputGlassClass(!!errors.dni)}
              placeholder="12345678"
            />
            {errors.dni && <p className="text-xs text-red-400 ml-1">{errors.dni}</p>}
          </div>

          {/* Teléfono */}
          <div className="space-y-2 group">
            <label className="flex items-center text-sm font-medium text-gray-400 group-focus-within:text-red-400 transition-colors ml-1">
              <Phone className="w-4 h-4 mr-2" /> Teléfono
            </label>
            <input
              type="tel"
              name="telefono"
              value={formData.telefono}
              onChange={handleChange}
              className={inputGlassClass(!!errors.telefono)}
              placeholder="+54 261..."
            />
            {errors.telefono && <p className="text-xs text-red-400 ml-1">{errors.telefono}</p>}
          </div>

          {/* Monto de Pago */}
          <div className="space-y-2 group">
            <label className="flex items-center text-sm font-medium text-gray-400 group-focus-within:text-red-400 transition-colors ml-1">
              <DollarSign className="w-4 h-4 mr-2" /> Monto de Pago
            </label>
            <input
              type="number"
              name="monto_pago"
              value={formData.monto_pago}
              onChange={handleChange}
              className={inputGlassClass(!!errors.monto_pago)}
              placeholder="0.00"
            />
            {errors.monto_pago && <p className="text-xs text-red-400 ml-1">{errors.monto_pago}</p>}
          </div>

          {/* Tipo de Evento */}
          <div className="space-y-2 group">
            <label className="flex items-center text-sm font-medium text-gray-400 group-focus-within:text-red-400 transition-colors ml-1">
              <Heart className="w-4 h-4 mr-2" /> Tipo de Evento
            </label>
            <select
              name="tipo_evento"
              value={formData.tipo_evento}
              onChange={handleChange}
              className={inputGlassClass(!!errors.tipo_evento)}
            >
              <option value="" className="bg-[#121214]">Seleccionar...</option>
              <option value="casamiento" className="bg-[#121214]">Casamiento</option>
              <option value="fiesta_15" className="bg-[#121214]">Fiesta de 15</option>
              <option value="cumpleanos" className="bg-[#121214]">Cumpleaños</option>
              <option value="fiesta_egresados" className="bg-[#121214]">Fiesta de Egresados</option>
            </select>
          </div>

          {/* Selector de Fecha Personalizado */}
          <div className="space-y-2 group">
            <label className="flex items-center text-sm font-medium text-gray-400 group-focus-within:text-red-400 transition-colors ml-1">
              <Calendar className="w-4 h-4 mr-2" /> Fecha del Evento
            </label>
            <button
              type="button"
              onClick={() => setShowCalendar(true)}
              className={`${inputGlassClass(!!errors.fecha_evento)} text-left flex justify-between items-center`}
            >
              <span className={formData.fecha_evento ? 'text-white' : 'text-gray-500'}>
                {formData.fecha_evento ? formData.fecha_evento : 'Seleccionar fecha'}
              </span>
              {checkingDate ? (
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-red-500 border-t-transparent"></div>
              ) : (
                <Calendar className="w-4 h-4 text-gray-500" />
              )}
            </button>
            {errors.fecha_evento && <p className="text-xs text-red-400 ml-1">{errors.fecha_evento}</p>}
          </div>
        </div>

        <button
          type="submit"
          disabled={loading || checkingDate}
          className={`
            w-full py-4 rounded-2xl font-bold text-white uppercase tracking-widest
            transition-all duration-500 flex items-center justify-center
            ${loading 
              ? 'bg-white/10 cursor-not-allowed opacity-50' 
              : 'bg-gradient-to-r from-red-600 to-red-500 hover:scale-[1.01] shadow-[0_0_25px_rgba(220,38,38,0.2)] hover:shadow-[0_0_40px_rgba(220,38,38,0.4)] border border-red-400/20'
            }
          `}
        >
          {loading ? (
            <div className="animate-spin rounded-full h-6 w-6 border-2 border-white border-t-transparent"></div>
          ) : (
            <>
              <Save className="w-5 h-5 mr-3" /> Registrar Cliente
            </>
          )}
        </button>
      </form>

      {showCalendar && (
        <CustomCalendar
          selectedDate={formData.fecha_evento}
          onDateSelect={(date) => {
            handleDateChange(date);
            setShowCalendar(false);
          }}
          onClose={() => setShowCalendar(false)}
          occupiedDates={occupiedDates}
          minDate={new Date().toISOString().split('T')[0]}
        />
      )}
    </div>
  );
};