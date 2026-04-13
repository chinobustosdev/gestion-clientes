import React from 'react';
import { Download, Calendar, User, Phone, CreditCard, Trash2, Heart, SearchX } from 'lucide-react';
import { Client } from '../types/client';
import { generateReceiptPDF } from '../lib/pdfGenerator';
import toast from 'react-hot-toast';
import Swal from 'sweetalert2';
import { motion, AnimatePresence } from 'framer-motion';

interface ClientListProps {
  clients: Client[];
  loading: boolean;
  searchTerm: string;
  onDeleteClient: (clientId: string) => Promise<void>;
}

export const ClientList: React.FC<ClientListProps> = ({ clients, loading, searchTerm, onDeleteClient }) => {

  const handleDownloadReceipt = async (client: Client) => {
    try {
      toast.loading('Generando PDF...', { id: 'pdf-toast', style: { borderRadius: '10px', background: '#333', color: '#fff' } });
      await generateReceiptPDF(client);
      toast.success('PDF generado exitosamente', { id: 'pdf-toast' });
    } catch (error) {
      toast.error('Error al generar el PDF', { id: 'pdf-toast' });
    }
  };

  const handleDeleteClient = async (client: Client) => {
    const result = await Swal.fire({
      title: '¿Estás seguro?',
      text: `Se eliminará al cliente ${client.nombre_apellido}`,
      icon: 'warning',
      background: '#1a1a1a',
      color: '#fff',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#374151',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar',
      customClass: {
        popup: 'rounded-3xl border border-white/10 backdrop-blur-xl'
      }
    });

    if (result.isConfirmed) {
      try {
        await onDeleteClient(client.id);
        toast.success('Cliente eliminado');
      } catch (error) {
        toast.error('Error al eliminar');
      }
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="h-24 bg-white/5 animate-pulse rounded-2xl border border-white/5" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between px-2">
        <h3 className="text-xl font-bold text-white flex items-center gap-2">
          <User className="w-5 h-5 text-red-500" />
          Clientes Registrados
          {searchTerm && (
            <span className="text-sm font-normal text-gray-400 bg-white/5 px-3 py-1 rounded-full border border-white/10">
              {clients.length} resultados para "{searchTerm}"
            </span>
          )}
        </h3>
      </div>
      
      <div className="space-y-4">
        <AnimatePresence mode='popLayout'>
          {clients.map((client, index) => (
            <motion.div
              key={client.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ delay: index * 0.05, duration: 0.3 }}
              className="group bg-white/5 backdrop-blur-md border border-white/10 p-5 rounded-3xl hover:bg-white/[0.08] hover:border-white/20 transition-all shadow-xl"
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
                  {/* Info Personal */}
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-400">
                      <User className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-semibold text-white group-hover:text-blue-400 transition-colors">{client.nombre_apellido}</p>
                      <p className="text-xs text-gray-500">DNI: {client.dni}</p>
                    </div>
                  </div>
                  
                  {/* Teléfono */}
                  <div className="flex items-center gap-3">
                    <Phone className="w-4 h-4 text-emerald-500" />
                    <p className="text-sm text-gray-300">{client.telefono}</p>
                  </div>
                  
                  {/* Tipo Evento */}
                  <div className="flex items-center gap-3">
                    <Heart className="w-4 h-4 text-red-500" />
                    <p className="text-sm text-gray-300 capitalize">
                      {client.eventos?.[0]?.tipo_evento?.replace('_', ' ') || 'Sin evento'}
                    </p>
                  </div>
                  
                  {/* Monto */}
                  <div className="flex items-center gap-3">
                    <CreditCard className="w-4 h-4 text-purple-500" />
                    <p className="font-mono font-bold text-white">
                      ${(client.eventos?.[0]?.monto_pago ?? 0).toLocaleString('es-ES')}
                    </p>
                  </div>
                  
                  {/* Fecha */}
                  <div className="flex items-center gap-3">
                    <Calendar className="w-4 h-4 text-orange-500" />
                    <p className="text-sm text-gray-300">
                      {client.eventos?.[0]?.fecha_evento 
                        ? format(new Date(client.eventos[0].fecha_evento + 'T12:00:00'), 'dd/MM/yyyy') 
                        : '---'}
                    </p>
                  </div>
                </div>
                
                {/* Acciones */}
                <div className="flex items-center gap-3 self-end lg:self-center">
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => handleDeleteClient(client)}
                    className="p-3 bg-red-500/10 text-red-500 rounded-2xl hover:bg-red-500 hover:text-white transition-all border border-red-500/20"
                    title="Eliminar"
                  >
                    <Trash2 className="w-4 h-4" />
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleDownloadReceipt(client)}
                    className="flex items-center gap-2 px-5 py-3 bg-white/10 text-white rounded-2xl hover:bg-white/20 transition-all border border-white/10 font-medium"
                  >
                    <Download className="w-4 h-4 text-blue-400" />
                    PDF
                  </motion.button>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        
        {clients.length === 0 && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }}
            className="text-center py-20 bg-white/5 rounded-3xl border border-dashed border-white/10"
          >
            <SearchX className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <h4 className="text-xl font-medium text-white mb-2">No hay resultados</h4>
            <p className="text-gray-500">Prueba ajustando los filtros de búsqueda</p>
          </motion.div>
        )}
      </div>
    </div>
  );
};