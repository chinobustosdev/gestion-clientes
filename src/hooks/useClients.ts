import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Client, Evento } from '../types/client';
import toast from 'react-hot-toast';

export const useClients = () => {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchClients = async () => {
    // Check if Supabase is properly configured
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
    const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
    
    if (!supabaseUrl || !supabaseKey || 
        supabaseUrl.includes('placeholder') || supabaseKey.includes('placeholder') ||
        supabaseUrl === 'your_supabase_project_url' || supabaseKey === 'your_supabase_anon_key' ||
        !supabaseUrl.startsWith('https://') || supabaseUrl.length < 20) {
      console.warn('Supabase not configured. Skipping data fetch.');
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('clientes')
        .select('*, eventos(*)')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setClients(data || []);
    } catch (error) {
      console.error('Error fetching clients:', error);
      // Don't show toast error for network issues when Supabase is not configured
      if (supabaseUrl && !supabaseUrl.includes('placeholder') && supabaseUrl.startsWith('https://')) {
        toast.error('Error al cargar los clientes');
      }
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const setupRealtimeSubscription = () => {
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
    const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
    
    if (!supabaseUrl || !supabaseKey || 
        supabaseUrl.includes('placeholder') || supabaseKey.includes('placeholder') ||
        supabaseUrl === 'your_supabase_project_url' || supabaseKey === 'your_supabase_anon_key' ||
        !supabaseUrl.startsWith('https://') || supabaseUrl.length < 20) {
      return null;
    }

    const realtimeChannel = supabase
      .channel('public:*')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'clientes'
        },
        (payload) => {
          console.log('Cambio en clientes:', payload);
          fetchClients();
        }
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'eventos'
        },
        (payload) => {
          console.log('Cambio en eventos:', payload);
          fetchClients();
        }
      )
      .subscribe();

    return realtimeChannel;
  };
  const addClient = async (clientData: Omit<Client, 'id' | 'created_at'>) => {
    // Check if Supabase is properly configured
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
    const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
    
    if (!supabaseUrl || !supabaseKey || supabaseUrl.includes('placeholder') || supabaseKey.includes('placeholder')) {
      toast.error('Supabase no está configurado. Por favor, configura la base de datos.');
      throw new Error('Supabase not configured');
    }

    try {
      const { data, error } = await supabase
        .from('clientes')
        .insert([clientData])
        .select()
        .single();

      if (error) throw error;
      toast.success('Cliente registrado exitosamente');
      // Los datos se actualizarán automáticamente via realtime
      return data;
    } catch (error) {
      console.error('Error completo al registrar cliente:', error);
      
      // Mostrar error más específico
      if (error instanceof Error) {
        toast.error(`Error al registrar: ${error.message}`);
      } else {
        toast.error('Error desconocido al registrar el cliente');
      }
      throw error;
    }
  };

  const addEvento = async (eventoData: Omit<Evento, 'id' | 'created_at'>) => {
    try {
      const { data, error } = await supabase
        .from('eventos')
        .insert([eventoData])
        .select()
        .single();

      if (error) throw error;
      
      toast.success('Evento registrado exitosamente');
      return data;
    } catch (error) {
      console.error('Error al registrar evento:', error);
      
      if (error instanceof Error) {
        toast.error(`Error al registrar evento: ${error.message}`);
      } else {
        toast.error('Error desconocido al registrar el evento');
      }
      throw error;
    }
  };

  const deleteClient = async (clientId: string) => {
    // Check if Supabase is properly configured
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
    const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
    
    if (!supabaseUrl || !supabaseKey || supabaseUrl.includes('placeholder') || supabaseKey.includes('placeholder')) {
      toast.error('Supabase no está configurado. Por favor, configura la base de datos.');
      throw new Error('Supabase not configured');
    }

    try {
      const { error } = await supabase
        .from('clientes')
        .delete()
        .eq('id', clientId);

      if (error) throw error;
      toast.success('Cliente eliminado exitosamente');
      // Los datos se actualizarán automáticamente via realtime
    } catch (error) {
      console.error('Error al eliminar cliente:', error);
      
      if (error instanceof Error) {
        toast.error(`Error al eliminar: ${error.message}`);
      } else {
        toast.error('Error desconocido al eliminar el cliente');
      }
      throw error;
    }
  };
  const checkDniExists = async (dni: string): Promise<boolean> => {
    // Check if Supabase is properly configured
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
    const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
    
    if (!supabaseUrl || !supabaseKey || 
        supabaseUrl.includes('placeholder') || supabaseKey.includes('placeholder') ||
        supabaseUrl === 'your_supabase_project_url' || supabaseKey === 'your_supabase_anon_key' ||
        !supabaseUrl.startsWith('https://') || supabaseUrl.length < 20) {
      return false;
    }

    try {
      const { data, error } = await supabase
        .from('clientes')
        .select('id')
        .eq('dni', dni)
        .maybeSingle();

      if (error && error.code !== 'PGRST116') {
        throw error;
      }

      return !!data;
    } catch (error) {
      console.error('Error checking DNI:', error);
      return false;
    }
  };

  const checkDateExists = async (fecha: string): Promise<boolean> => {
    // Check if Supabase is properly configured
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
    const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
    
    if (!supabaseUrl || !supabaseKey || 
        supabaseUrl.includes('placeholder') || supabaseKey.includes('placeholder') ||
        supabaseUrl === 'your_supabase_project_url' || supabaseKey === 'your_supabase_anon_key' ||
        !supabaseUrl.startsWith('https://') || supabaseUrl.length < 20) {
      return false;
    }

    try {
      // Esta consulta busca EXACTAMENTE la fecha completa (YYYY-MM-DD)
      // No solo el día, sino día + mes + año específicos
      const { data, error } = await supabase
        .from('eventos')
        .select('id')
        .eq('fecha_evento', fecha)
        .maybeSingle();

      if (error && error.code !== 'PGRST116') {
        throw error;
      }

      return !!data;
    } catch (error) {
      console.error('Error checking date:', error);
      return false;
    }
  };

  useEffect(() => {
    fetchClients();
    
    // Setup realtime subscription
    const subscription = setupRealtimeSubscription();
    
    // También configurar un intervalo de respaldo para asegurar sincronización
    const intervalId = setInterval(() => {
      // Solo hacer fetch si Supabase está configurado
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
      
      if (supabaseUrl && supabaseKey && 
          !supabaseUrl.includes('placeholder') && !supabaseKey.includes('placeholder') &&
          supabaseUrl !== 'your_supabase_project_url' && supabaseKey !== 'your_supabase_anon_key' &&
          supabaseUrl.startsWith('https://') && supabaseUrl.length >= 20) {
        fetchClients();
      }
    }, 30000); // Cada 30 segundos como respaldo
    
    // Cleanup subscription on unmount
    return () => {
      if (subscription) {
        supabase.removeChannel(subscription);
      }
      clearInterval(intervalId);
    };
  }, []);

  return {
    clients,
    loading,
    addClient,
    addEvento,
    deleteClient,
    checkDniExists,
    checkDateExists,
    refetch: fetchClients
  };
};