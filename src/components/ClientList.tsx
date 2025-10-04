import React from 'react';
import { Download, Calendar, User, Phone, CreditCard, Trash2, Heart } from 'lucide-react';
import { Client } from '../types/client';
import { generateReceiptPDF } from '../lib/pdfGenerator';
import toast from 'react-hot-toast';
import Swal from 'sweetalert2';

interface ClientListProps {
  clients: Client[];
  loading: boolean;
  searchTerm: string;
  onDeleteClient: (clientId: string) => Promise<void>;
}

export const ClientList: React.FC<ClientListProps> = ({ clients, loading, searchTerm, onDeleteClient }) => {

  const handleDownloadReceipt = async (client: Client) => {
    try {
      toast.loading('Generando PDF...');
      await generateReceiptPDF(client);
      toast.dismiss();
      toast.success('PDF generado exitosamente');
    } catch (error) {
      toast.dismiss();
      toast.error('Error al generar el PDF');
      console.error('Error:', error);
    }
  };

  const handleDeleteClient = async (client: Client) => {
    const result = await Swal.fire({
      title: '¿Estás seguro?',
      text: `Se eliminará al cliente ${client.nombre_apellido} y todos sus eventos asociados`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc2626',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar',
      reverseButtons: true
    });

    if (result.isConfirmed) {
      try {
        await onDeleteClient(client.id);
        Swal.fire({
          title: '¡Eliminado!',
          text: 'El cliente ha sido eliminado exitosamente',
          icon: 'success',
          timer: 2000,
          showConfirmButton: false
        });
      } catch (error) {
        console.error('Error al eliminar cliente:', error);
        Swal.fire({
          title: 'Error',
          text: 'Hubo un problema al eliminar el cliente',
          icon: 'error',
          confirmButtonColor: '#3b82f6'
        });
      }
    }
  };
  if (loading) {
    return (
      <div className="bg-white rounded-2xl shadow-xl p-8">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-300 rounded mb-6"></div>
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-24 bg-gray-200 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (clients.length === 0) {
    return (
      <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
        <User className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-gray-900 mb-2">No hay clientes registrados</h3>
        <p className="text-gray-600">Los clientes registrados aparecerán aquí</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-xl p-8">
      <div className="mb-6">
        <h3 className="text-2xl font-bold text-gray-900">
          Clientes Registrados
          {searchTerm && (
            <span className="text-lg font-normal text-gray-600 ml-2">
              - {clients.length} resultado{clients.length !== 1 ? 's' : ''} para "{searchTerm}"
            </span>
          )}
        </h3>
      </div>
      
      <div className="space-y-4">
        {clients.map((client) => (
          <div
            key={client.id}
            className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow"
          >
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                <div className="flex items-center">
                  <User className="w-4 h-4 text-blue-600 mr-2 flex-shrink-0" />
                  <div>
                    <p className="font-medium text-gray-900">{client.nombre_apellido}</p>
                    <p className="text-sm text-gray-500">DNI: {client.dni}</p>
                  </div>
                </div>
                
                <div className="flex items-center">
                  <Phone className="w-4 h-4 text-green-600 mr-2 flex-shrink-0" />
                  <p className="text-gray-700">{client.telefono}</p>
                </div>
                
                <div className="flex items-center">
                  <Heart className="w-4 h-4 text-pink-600 mr-2 flex-shrink-0" />
                  <p className="text-gray-700">
                    {client.eventos?.[0]?.tipo_evento === 'casamiento' ? 'Casamiento' : 
                     client.eventos?.[0]?.tipo_evento === 'fiesta_15' ? 'Fiesta de 15' : 
                     client.eventos?.[0]?.tipo_evento === 'cumpleanos' ? 'Cumpleaños' : 
                     client.eventos?.[0]?.tipo_evento === 'fiesta_egresados' ? 'Fiesta de Egresados' : 
                     client.eventos?.[0]?.tipo_evento === 'otro' ? 'Otro' : 'Sin tipo'}
                  </p>
                </div>
                
                <div className="flex items-center">
                  <CreditCard className="w-4 h-4 text-purple-600 mr-2 flex-shrink-0" />
                  <p className="font-semibold text-gray-900">
                    ${(client.eventos?.[0]?.monto_pago ?? 0).toLocaleString('es-ES')}
                  </p>
                </div>
                
                <div className="flex items-center">
                  <Calendar className="w-4 h-4 text-orange-600 mr-2 flex-shrink-0" />
                  <p className="text-gray-700">
                    {client.eventos?.[0]?.fecha_evento ? new Date(client.eventos[0].fecha_evento + 'T12:00:00').toLocaleDateString('es-ES') : 'Sin fecha'}
                  </p>
                </div>
              </div>
              
              <div className="flex-shrink-0 flex gap-2">
                <button
                  onClick={() => handleDeleteClient(client)}
                  className="flex items-center px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                  title="Eliminar cliente"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDownloadReceipt(client)}
                  className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Descargar PDF
                </button>
              </div>
            </div>
          </div>
        ))}
        
        {clients.length === 0 && searchTerm && (
          <div className="text-center py-8">
            <User className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <h4 className="text-lg font-medium text-gray-900 mb-2">No se encontraron resultados</h4>
            <p className="text-gray-600">
              No hay clientes que coincidan con "{searchTerm}"
            </p>
          </div>
        )}
      </div>
    </div>
  );
};