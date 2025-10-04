import React from 'react';
import { Toaster } from 'react-hot-toast';
import { Users, Search, BarChart3, UserPlus, List } from 'lucide-react';
import { ClientForm } from './components/ClientForm';
import { ClientList } from './components/ClientList';
import { Dashboard } from './components/Dashboard';
import { useClients } from './hooks/useClients';
import { FormData } from './types/client';
import { calendarService } from './lib/googleCalendar';
import toast from 'react-hot-toast';

function App() {
  const { clients, loading, addClient, addEvento, deleteClient, checkDniExists, checkDateExists } = useClients();
  const [submitting, setSubmitting] = React.useState(false);
  const [searchTerm, setSearchTerm] = React.useState('');
  const [activeSection, setActiveSection] = React.useState<'dashboard' | 'register' | 'clients'>('dashboard');

  const filteredClients = React.useMemo(() => {
    if (!searchTerm.trim()) return clients;
    
    const term = searchTerm.toLowerCase().trim();
    return clients.filter(client => 
      client.nombre_apellido.toLowerCase().includes(term) ||
      client.dni.includes(term) ||
      client.telefono.toLowerCase().includes(term)
    );
  }, [clients, searchTerm]);

  const handleFormSubmit = async (formData: FormData) => {
    setSubmitting(true);
    
    try {
      // Check if DNI already exists
      const dniExists = await checkDniExists(formData.dni);
      if (dniExists) {
        toast.error('Ya existe un cliente registrado con este DNI');
        return;
      }

      // Check if date already exists
      const dateExists = await checkDateExists(formData.fecha_evento);
      if (dateExists) {
        toast.error('Esta fecha no está disponible. Ya existe un evento programado para esta fecha.');
        return;
      }

      // Check for calendar conflicts
      const hasConflict = await calendarService.checkEventExists(formData.fecha_evento);
      if (hasConflict) {
        toast.error('Esta fecha no está disponible. Ya existe un evento agendado en el calendario.');
        return;
      }

      // Crear cliente en Supabase
      const clientData = {
        nombre_apellido: formData.nombre_apellido,
        dni: formData.dni,
        telefono: formData.telefono
      };

      const newClient = await addClient(clientData);

      // Crear evento asociado al cliente
      const eventoData = {
        cliente_id: newClient.id,
        fecha_evento: formData.fecha_evento,
        monto_pago: parseFloat(formData.monto_pago),
        tipo_evento: formData.tipo_evento
      };

      await addEvento(eventoData);

      // Crear evento en Google Calendar
      const eventData = {
        summary: `${
          formData.tipo_evento === 'casamiento' ? 'Casamiento' : 
          formData.tipo_evento === 'fiesta_15' ? 'Fiesta de 15' : 
          formData.tipo_evento === 'cumpleanos' ? 'Cumpleaños' : 
          formData.tipo_evento === 'fiesta_egresados' ? 'Fiesta de Egresados' : 
          'Evento'
        } - ${formData.nombre_apellido}`,
        start: { date: formData.fecha_evento },
        end: { date: formData.fecha_evento },
        description: `Cliente: ${formData.nombre_apellido}\nDNI: ${formData.dni}\nTeléfono: ${formData.telefono}\nTipo: ${
          formData.tipo_evento === 'casamiento' ? 'Casamiento' : 
          formData.tipo_evento === 'fiesta_15' ? 'Fiesta de 15' : 
          formData.tipo_evento === 'cumpleanos' ? 'Cumpleaños' : 
          formData.tipo_evento === 'fiesta_egresados' ? 'Fiesta de Egresados' : 
          'Otro'
        }\nMonto: $${formData.monto_pago}`
      };

      await calendarService.createEvent(eventData);
      toast.success('Evento agendado en Google Calendar');

      // Forzar actualización de datos después de crear evento
      setTimeout(() => {
        // Los datos se actualizarán automáticamente via realtime
      }, 100);

    } catch (error) {
      console.error('Error:', error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <Toaster 
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#363636',
            color: '#fff',
          },
        }}
      />
      
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-center">
              <Users className="w-8 h-8 text-blue-600 mr-3" />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Gestión de Clientes</h1>
                <p className="text-gray-600">Sistema integral de registro y administración</p>
              </div>
            </div>
            
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              {/* Navegación */}
              <nav className="flex bg-gray-100 rounded-lg p-1">
                <button
                  onClick={() => setActiveSection('register')}
                  className={`flex items-center px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    activeSection === 'register'
                      ? 'bg-white text-blue-600 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <UserPlus className="w-4 h-4 mr-2" />
                  Registrar
                </button>
                <button
                  onClick={() => setActiveSection('dashboard')}
                  className={`flex items-center px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    activeSection === 'dashboard'
                      ? 'bg-white text-blue-600 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <BarChart3 className="w-4 h-4 mr-2" />
                  Dashboard
                </button>
                <button
                  onClick={() => setActiveSection('clients')}
                  className={`flex items-center px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    activeSection === 'clients'
                      ? 'bg-white text-blue-600 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <List className="w-4 h-4 mr-2" />
                  Clientes
                </button>
              </nav>
              
              {/* Buscador - solo visible en la sección de clientes */}
              {activeSection === 'clients' && (
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="text"
                    placeholder="Buscar..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-9 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent w-48 bg-gray-50 focus:bg-white transition-colors text-sm"
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeSection === 'dashboard' && (
          <Dashboard clients={clients} loading={loading} />
        )}
        
        {activeSection === 'register' && (
          <ClientForm onSubmit={handleFormSubmit} loading={submitting} checkDateExists={checkDateExists} />
        )}
        
        {activeSection === 'clients' && (
          <ClientList 
            clients={filteredClients} 
            loading={loading} 
            searchTerm={searchTerm}
            onDeleteClient={deleteClient}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="text-center text-gray-500 text-sm">
            <p>© 2025 Sistema de Gestión de Clientes. Todos los derechos reservados.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;