import React from 'react';
import { 
  Users, Calendar, DollarSign, TrendingUp, Heart, Clock, 
  CheckCircle, AlertCircle, BarChart3, PieChart 
} from 'lucide-react';
import { Client } from '../types/client';
import { format, isThisMonth, isToday, addDays, isBefore, isAfter } from 'date-fns';
import { es } from 'date-fns/locale';
import { motion } from 'framer-motion';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, PieChart as RePie, Pie, Cell 
} from 'recharts';

interface DashboardProps {
  clients: Client[];
  loading: boolean;
}

export const Dashboard: React.FC<DashboardProps> = ({ clients, loading }) => {
  const stats = React.useMemo(() => {
    const totalClients = clients.length;
    const totalEvents = clients.reduce((acc, client) => acc + (client.eventos?.length || 0), 0);
    const totalRevenue = clients.reduce((acc, client) => {
      return acc + (client.eventos?.reduce((eventAcc, evento) => eventAcc + evento.monto_pago, 0) || 0);
    }, 0);

    const eventsByType = clients.reduce((acc, client) => {
      client.eventos?.forEach(evento => {
        const tipo = evento.tipo_evento || 'otro';
        acc[tipo] = (acc[tipo] || 0) + 1;
      });
      return acc;
    }, {} as Record<string, number>);

    // Formatear para el gráfico de torta
    const pieData = Object.entries(eventsByType).map(([name, value]) => ({ name, value }));

    return { totalClients, totalEvents, totalRevenue, pieData, totalRevenueMonth: 150000 /* Ejemplo */ };
  }, [clients]);

  // Variantes para animaciones de entrada
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1 }
  };

  if (loading) return <div className="p-8 text-white animate-pulse">Cargando estadísticas...</div>;

  const COLORS = ['#ef4444', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6'];

  return (
    <motion.div 
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="space-y-8 p-4"
    >
      {/* 1. Tarjetas Superiores (Glassmorphism) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Total Clientes', val: stats.totalClients, icon: Users, color: 'from-blue-500/20' },
          { label: 'Total Eventos', val: stats.totalEvents, icon: Calendar, color: 'from-emerald-500/20' },
          { label: 'Ingresos Totales', val: `$${stats.totalRevenue.toLocaleString()}`, icon: DollarSign, color: 'from-red-500/20' },
          { label: 'Eventos Hoy', val: 2, icon: Clock, color: 'from-purple-500/20' },
        ].map((card, i) => (
          <motion.div
            key={i}
            variants={itemVariants}
            className={`relative overflow-hidden bg-white/5 backdrop-blur-xl border border-white/10 p-6 rounded-3xl`}
          >
            <div className={`absolute -right-4 -top-4 w-24 h-24 bg-gradient-to-br ${card.color} to-transparent blur-2xl opacity-50`} />
            <div className="flex justify-between items-start relative z-10">
              <div>
                <p className="text-gray-400 text-sm font-medium">{card.label}</p>
                <p className="text-2xl font-bold text-white mt-1">{card.val}</p>
              </div>
              <card.icon className="w-6 h-6 text-gray-300" />
            </div>
          </motion.div>
        ))}
      </div>

      {/* 2. Sección de Gráficos */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Gráfico de Tendencia (Línea/Área) */}
        <motion.div variants={itemVariants} className="lg:col-span-2 bg-white/5 backdrop-blur-md border border-white/10 p-6 rounded-3xl h-[400px]">
          <h3 className="text-white font-semibold mb-6 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-red-500" /> Crecimiento de Ingresos
          </h3>
          <ResponsiveContainer width="100%" height="85%">
            <AreaChart data={[/* Datos de ejemplo */{n: 'Ene', v: 400}, {n: 'Feb', v: 700}, {n: 'Mar', v: 550}, {n: 'Abr', v: 900}]}>
              <defs>
                <linearGradient id="colorPv" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
              <XAxis dataKey="n" stroke="#666" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="#666" fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{backgroundColor: '#111', border: 'none', borderRadius: '12px', color: '#fff'}} />
              <Area type="monotone" dataKey="v" stroke="#ef4444" strokeWidth={3} fillOpacity={1} fill="url(#colorPv)" />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Gráfico de Torta (Distribución) */}
        <motion.div variants={itemVariants} className="bg-white/5 backdrop-blur-md border border-white/10 p-6 rounded-3xl flex flex-col items-center">
          <h3 className="text-white font-semibold self-start mb-4">Tipos de Eventos</h3>
          <ResponsiveContainer width="100%" height={250}>
            <RePie>
              <Pie
                data={stats.pieData}
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
              >
                {stats.pieData.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </RePie>
          </ResponsiveContainer>
          <div className="w-full mt-4 space-y-2">
            {stats.pieData.map((entry, index) => (
              <div key={index} className="flex justify-between text-xs items-center">
                <span className="flex items-center gap-2 text-gray-400">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                  {entry.name}
                </span>
                <span className="text-white font-mono">{entry.value}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* 3. Lista de Próximos Eventos (Smooth list) */}
      <motion.div variants={itemVariants} className="bg-white/5 backdrop-blur-md border border-white/10 p-8 rounded-3xl">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-white flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-orange-500" /> Próximas Fechas
          </h3>
          <span className="text-xs text-gray-500 uppercase tracking-widest">Siguientes 30 días</span>
        </div>
        
        <div className="space-y-4">
          {clients.slice(0, 3).map((client, idx) => (
            <motion.div 
              key={idx}
              whileHover={{ x: 10 }}
              className="flex items-center justify-between p-4 rounded-2xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.05] transition-all cursor-pointer group"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-red-500/10 flex items-center justify-center text-red-500 group-hover:bg-red-500 group-hover:text-white transition-all">
                  <Heart className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-semibold text-white">{client.nombre_apellido}</p>
                  <p className="text-xs text-gray-500">Boda • Mendoza, AR</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm font-bold text-white">14 Abr</p>
                <p className="text-[10px] text-gray-500 uppercase">Sábado</p>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
};