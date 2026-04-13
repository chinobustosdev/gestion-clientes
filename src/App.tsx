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
      const dniExists = await checkDniExists(formData.dni);
      if (dniExists) {
        toast.error('Ya existe un cliente registrado con este DNI');
        return;
      }
      const dateExists = await checkDateExists(formData.fecha_evento);
      if (dateExists) {
        toast.error('Esta fecha no está disponible.');
        return;
      }
      const hasConflict = await calendarService.checkEventExists(formData.fecha_evento);
      if (hasConflict) {
        toast.error('Conflicto en Google Calendar.');
        return;
      }

      const clientData = { nombre_apellido: formData.nombre_apellido, dni: formData.dni, telefono: formData.telefono };
      const newClient = await addClient(clientData);
      const eventoData = { cliente_id: newClient.id, fecha_evento: formData.fecha_evento, monto_pago: parseFloat(formData.monto_pago), tipo_evento: formData.tipo_evento };
      await addEvento(eventoData);

      toast.success('Evento registrado con éxito');
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    // FONDO OSCURO CON GRADIENTES DINÁMICOS (Efecto manchas de color)
    <div className="min-h-screen bg-[#0a0a0c] relative overflow-hidden text-gray-100">
      {/* Círculos decorativos para el efecto Glass detras */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-purple-900/20 blur-[120px] rounded-full"></div>
      <div className="absolute bottom-[10%] right-[-5%] w-[30%] h-[30%] bg-blue-900/20 blur-[120px] rounded-full"></div>

      <Toaster 
        position="top-right"
        toastOptions={{
          style: {
            background: 'rgba(255, 255, 255, 0.1)',
            backdropFilter: 'blur(10px)',
            color: '#fff',
            border: '1px solid rgba(255, 255, 255, 0.1)',
          },
        }}
      />
      
      {/* HEADER GLASSMORPHISM */}
      <header className="sticky top-0 z-50 bg-black/40 backdrop-blur-lg border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-center">
              <div className="p-2 bg-red-500/20 rounded-lg mr-3">
                <Users className="w-8 h-8 text-red-500" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
                  Gestión de Clientes
                </h1>
                <p className="text-gray-400 text-sm">Panel de Administración </p>
              </div>
            </div>
            
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              {/* NAVEGACIÓN GLASS */}
              <nav className="flex bg-white/5 p-1 rounded-xl border border-white/10">
                {[
                  { id: 'register', icon: UserPlus, label: 'Registrar' },
                  { id: 'dashboard', icon: BarChart3, label: 'Dashboard' },
                  { id: 'clients', icon: List, label: 'Clientes' }
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setActiveSection(item.id as any)}
                    className={`flex items-center px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 ${
                      activeSection === item.id
                        ? 'bg-white/10 text-white shadow-[0_0_15px_rgba(255,255,255,0.1)] border border-white/20'
                        : 'text-gray-400 hover:text-gray-200 hover:bg-white/5'
                    }`}
                  >
                    <item.icon className="w-4 h-4 mr-2" />
                    {item.label}
                  </button>
                ))}
              </nav>
              
              {/* BUSCADOR GLASS */}
              {activeSection === 'clients' && (
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 w-4 h-4" />
                  <input
                    type="text"
                    placeholder="Buscar..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-9 pr-3 py-2 bg-white/5 border border-white/10 rounded-xl focus:ring-2 focus:ring-red-500/50 focus:border-red-500/50 outline-none w-48 transition-all text-sm text-white placeholder:text-gray-600"
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* MAIN CONTENT con efecto de elevación */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10">
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
          {activeSection === 'dashboard' && (
            <Dashboard clients={clients} loading={loading} />
          )}
          
          {activeSection === 'register' && (
            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-1 shadow-2xl">
               <ClientForm onSubmit={handleFormSubmit} loading={submitting} checkDateExists={checkDateExists} />
            </div>
          )}
          
          {activeSection === 'clients' && (
            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl overflow-hidden shadow-2xl">
              <ClientList 
                clients={filteredClients} 
                loading={loading} 
                searchTerm={searchTerm}
                onDeleteClient={deleteClient}
              />
            </div>
          )}
        </div>
      </main>

      {/* FOOTER */}
      <footer className="border-t border-white/5 mt-16 bg-black/20 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center text-gray-500 text-sm">
            <p>© 2026 Sistema de Gestión de Clientes • Mendoza, Argentina</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;