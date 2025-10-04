import React from 'react';
import { 
  Users, 
  Calendar, 
  DollarSign, 
  TrendingUp, 
  Heart,
  Clock,
  CheckCircle,
  AlertCircle,
  BarChart3,
  PieChart
} from 'lucide-react';
import { Client } from '../types/client';
import { format, isThisMonth, isToday, addDays, isBefore, isAfter } from 'date-fns';
import { es } from 'date-fns/locale';

interface DashboardProps {
  clients: Client[];
  loading: boolean;
}

export const Dashboard: React.FC<DashboardProps> = ({ clients, loading }) => {
  // Calcular estadísticas
  const stats = React.useMemo(() => {
    const totalClients = clients.length;
    const totalEvents = clients.reduce((acc, client) => acc + (client.eventos?.length || 0), 0);
    const totalRevenue = clients.reduce((acc, client) => {
      return acc + (client.eventos?.reduce((eventAcc, evento) => eventAcc + evento.monto_pago, 0) || 0);
    }, 0);

    // Eventos por tipo
    const eventsByType = clients.reduce((acc, client) => {
      client.eventos?.forEach(evento => {
        const tipo = evento.tipo_evento || 'otro';
        acc[tipo] = (acc[tipo] || 0) + 1;
      });
      return acc;
    }, {} as Record<string, number>);

    // Eventos este mes
    const eventsThisMonth = clients.reduce((acc, client) => {
      return acc + (client.eventos?.filter(evento => 
        isThisMonth(new Date(evento.fecha_evento + 'T12:00:00'))
      ).length || 0);
    }, 0);

    // Ingresos este mes
    const revenueThisMonth = clients.reduce((acc, client) => {
      return acc + (client.eventos?.filter(evento => 
        isThisMonth(new Date(evento.fecha_evento + 'T12:00:00'))
      ).reduce((eventAcc, evento) => eventAcc + evento.monto_pago, 0) || 0);
    }, 0);

    // Próximos eventos (próximos 30 días)
    const upcomingEvents = clients.reduce((acc, client) => {
      const upcoming = client.eventos?.filter(evento => {
        const eventDate = new Date(evento.fecha_evento + 'T12:00:00');
        const today = new Date();
        const in30Days = addDays(today, 30);
        return isAfter(eventDate, today) && isBefore(eventDate, in30Days);
      }) || [];
      
      upcoming.forEach(evento => {
        acc.push({
          ...evento,
          cliente: client
        });
      });
      return acc;
    }, [] as any[]);

    // Eventos hoy
    const eventsToday = clients.reduce((acc, client) => {
      return acc + (client.eventos?.filter(evento => 
        isToday(new Date(evento.fecha_evento + 'T12:00:00'))
      ).length || 0);
    }, 0);

    return {
      totalClients,
      totalEvents,
      totalRevenue,
      eventsByType,
      eventsThisMonth,
      revenueThisMonth,
      upcomingEvents: upcomingEvents.sort((a, b) => 
        new Date(a.fecha_evento).getTime() - new Date(b.fecha_evento).getTime()
      ).slice(0, 5),
      eventsToday
    };
  }, [clients]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-white rounded-2xl shadow-xl p-6 animate-pulse">
              <div className="h-4 bg-gray-300 rounded mb-4"></div>
              <div className="h-8 bg-gray-300 rounded"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const getEventTypeIcon = (tipo: string) => {
    switch (tipo) {
      case 'casamiento':
        return <Heart className="w-5 h-5 text-pink-600" />;
      case 'fiesta_15':
        return <Calendar className="w-5 h-5 text-purple-600" />;
      case 'cumpleanos':
        return <Calendar className="w-5 h-5 text-yellow-600" />;
      case 'fiesta_egresados':
        return <Calendar className="w-5 h-5 text-green-600" />;
      default:
        return <Calendar className="w-5 h-5 text-blue-600" />;
    }
  };

  const getEventTypeName = (tipo: string) => {
    switch (tipo) {
      case 'casamiento':
        return 'Casamientos';
      case 'fiesta_15':
        return 'Fiestas de 15';
      case 'cumpleanos':
        return 'Cumpleaños';
      case 'fiesta_egresados':
        return 'Fiestas de Egresados';
      default:
        return 'Otros eventos';
    }
  };

  return (
    <div className="space-y-8">
      {/* Tarjetas de estadísticas principales */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl shadow-xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm font-medium">Total Clientes</p>
              <p className="text-3xl font-bold">{stats.totalClients}</p>
            </div>
            <Users className="w-12 h-12 text-blue-200" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-2xl shadow-xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm font-medium">Total Eventos</p>
              <p className="text-3xl font-bold">{stats.totalEvents}</p>
            </div>
            <Calendar className="w-12 h-12 text-green-200" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl shadow-xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100 text-sm font-medium">Ingresos Totales</p>
              <p className="text-3xl font-bold">${stats.totalRevenue.toLocaleString('es-ES')}</p>
            </div>
            <DollarSign className="w-12 h-12 text-purple-200" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl shadow-xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-orange-100 text-sm font-medium">Eventos Hoy</p>
              <p className="text-3xl font-bold">{stats.eventsToday}</p>
            </div>
            <Clock className="w-12 h-12 text-orange-200" />
          </div>
        </div>
      </div>

      {/* Estadísticas del mes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl shadow-xl p-6">
          <div className="flex items-center mb-4">
            <TrendingUp className="w-6 h-6 text-blue-600 mr-2" />
            <h3 className="text-xl font-bold text-gray-900">Este Mes</h3>
          </div>
          <div className="space-y-4">
            <div className="flex justify-between items-center p-4 bg-blue-50 rounded-lg">
              <span className="text-gray-700 font-medium">Eventos programados</span>
              <span className="text-2xl font-bold text-blue-600">{stats.eventsThisMonth}</span>
            </div>
            <div className="flex justify-between items-center p-4 bg-green-50 rounded-lg">
              <span className="text-gray-700 font-medium">Ingresos estimados</span>
              <span className="text-2xl font-bold text-green-600">${stats.revenueThisMonth.toLocaleString('es-ES')}</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-6">
          <div className="flex items-center mb-4">
            <PieChart className="w-6 h-6 text-purple-600 mr-2" />
            <h3 className="text-xl font-bold text-gray-900">Eventos por Tipo</h3>
          </div>
          <div className="space-y-3">
            {Object.entries(stats.eventsByType).map(([tipo, cantidad]) => (
              <div key={tipo} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center">
                  {getEventTypeIcon(tipo)}
                  <span className="ml-3 font-medium text-gray-700">
                    {getEventTypeName(tipo)}
                  </span>
                </div>
                <span className="text-lg font-bold text-gray-900">{cantidad}</span>
              </div>
            ))}
            {Object.keys(stats.eventsByType).length === 0 && (
              <p className="text-gray-500 text-center py-4">No hay eventos registrados</p>
            )}
          </div>
        </div>
      </div>

      {/* Próximos eventos */}
      <div className="bg-white rounded-2xl shadow-xl p-6">
        <div className="flex items-center mb-6">
          <AlertCircle className="w-6 h-6 text-orange-600 mr-2" />
          <h3 className="text-xl font-bold text-gray-900">Próximos Eventos (30 días)</h3>
        </div>
        
        {stats.upcomingEvents.length > 0 ? (
          <div className="space-y-4">
            {stats.upcomingEvents.map((evento) => (
              <div key={evento.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:shadow-md transition-shadow">
                <div className="flex items-center space-x-4">
                  {getEventTypeIcon(evento.tipo_evento)}
                  <div>
                    <p className="font-semibold text-gray-900">{evento.cliente.nombre_apellido}</p>
                    <p className="text-sm text-gray-600">
                      {getEventTypeName(evento.tipo_evento)} • ${evento.monto_pago.toLocaleString('es-ES')}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-gray-900">
                    {format(new Date(evento.fecha_evento + 'T12:00:00'), 'dd MMM yyyy', { locale: es })}
                  </p>
                  <p className="text-sm text-gray-600">
                    {format(new Date(evento.fecha_evento + 'T12:00:00'), 'EEEE', { locale: es })}
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
            <h4 className="text-lg font-medium text-gray-900 mb-2">¡Todo al día!</h4>
            <p className="text-gray-600">No hay eventos programados para los próximos 30 días</p>
          </div>
        )}
      </div>

      {/* Resumen rápido */}
      <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl shadow-xl p-6 text-white">
        <div className="flex items-center mb-4">
          <BarChart3 className="w-6 h-6 mr-2" />
          <h3 className="text-xl font-bold">Resumen Rápido</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center">
            <p className="text-3xl font-bold">{stats.totalClients}</p>
            <p className="text-indigo-100">Clientes registrados</p>
          </div>
          <div className="text-center">
            <p className="text-3xl font-bold">{stats.eventsThisMonth}</p>
            <p className="text-indigo-100">Eventos este mes</p>
          </div>
          <div className="text-center">
            <p className="text-3xl font-bold">${(stats.totalRevenue / 1000).toFixed(0)}K</p>
            <p className="text-indigo-100">Ingresos totales</p>
          </div>
        </div>
      </div>
    </div>
  );
};