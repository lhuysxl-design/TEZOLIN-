import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface StoreStatusData {
  auto_schedule: boolean;
  is_open: boolean;
  hours: {
    mon_fri: { open: string; close: string };
    sat: { open: string; close: string };
    sun: { closed: boolean; open?: string; close?: string };
  };
  messages: {
    open: string;
    closed: string;
    whatsapp_open: string;
    whatsapp_closed: string;
  };
  colors: {
    open: string;
    closed: string;
  };
}

const DEFAULT_STATUS: StoreStatusData = {
  auto_schedule: true,
  is_open: true,
  hours: {
    mon_fri: { open: "08:00", close: "18:00" },
    sat: { open: "08:00", close: "13:00" },
    sun: { closed: true }
  },
  messages: {
    open: "Estamos Online Agora",
    closed: "Loja Fechada no Momento",
    whatsapp_open: "Atendimento disponível agora no WhatsApp",
    whatsapp_closed: "Seu pedido será respondido no próximo horário de atendimento"
  },
  colors: {
    open: "#22c55e",
    closed: "#ef4444"
  }
};

export function useStoreStatus() {
  const [data, setData] = useState<StoreStatusData>(DEFAULT_STATUS);
  const [loading, setLoading] = useState(true);
  const [nowDate, setNowDate] = useState(new Date());

  useEffect(() => {
    let mounted = true;
    const timer = setInterval(() => setNowDate(new Date()), 30000); // Check every 30 seconds
    
    const fetchStatus = async () => {
      try {
        const { data: dbData, error } = await supabase
          .from("store_settings")
          .select("value")
          .eq("key", "store_status")
          .maybeSingle();
        
        if (mounted) {
          if (!error && dbData?.value) {
            setData(dbData.value as unknown as StoreStatusData);
          }
          setLoading(false);
        }
      } catch (err) {
        console.error("[StoreStatus] Error fetching status:", err);
        if (mounted) setLoading(false);
      }
    };

    fetchStatus();

    // Generate a unique channel ID to avoid "cannot add postgres_changes callbacks after subscribe" error
    // when multiple instances of the hook are used simultaneously
    const channelId = `store_status_${Math.random().toString(36).substring(2, 9)}`;
    const channel = supabase.channel(channelId);

    channel
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "store_settings",
          filter: "key=eq.store_status",
        },
        (payload) => {
          if (mounted && payload.new && payload.new.value) {
            console.log("[StoreStatus] Realtime update received");
            setData(payload.new.value as unknown as StoreStatusData);
          }
        }
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          console.log(`[StoreStatus] Realtime subscribed: ${channelId}`);
        }
        if (status === 'CHANNEL_ERROR') {
          console.error(`[StoreStatus] Realtime error on channel ${channelId}`);
        }
      });

    return () => {
      mounted = false;
      clearInterval(timer);
      supabase.removeChannel(channel);
    };
  }, []);

  const checkIfOpen = () => {
    if (!data) return false;
    if (!data.auto_schedule) return data.is_open;

    // Use Brazilian time for consistency
    const options: Intl.DateTimeFormatOptions = {
      timeZone: 'America/Sao_Paulo',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      weekday: 'long'
    };
    
    const formatter = new Intl.DateTimeFormat('pt-BR', options);
    const parts = formatter.formatToParts(nowDate);
    
    const hour = parts.find(p => p.type === 'hour')?.value || "00";
    const minute = parts.find(p => p.type === 'minute')?.value || "00";
    const weekday = parts.find(p => p.type === 'weekday')?.value.toLowerCase() || "";
    
    const timeStr = `${hour}:${minute}`;

    if (weekday.includes("domingo")) {
      if (data.hours.sun.closed) return false;
      return timeStr >= (data.hours.sun.open || "00:00") && timeStr <= (data.hours.sun.close || "00:00");
    } else if (weekday.includes("sábado") || weekday.includes("sabado")) {
      return timeStr >= data.hours.sat.open && timeStr <= data.hours.sat.close;
    } else {
      return timeStr >= data.hours.mon_fri.open && timeStr <= data.hours.mon_fri.close;
    }
  };

  const updateStatus = async (newData: StoreStatusData) => {
    const { error } = await supabase
      .from("store_settings")
      .upsert({ key: "store_status", value: newData as any }, { onConflict: "key" });
    
    if (!error) {
      setData(newData);
    }
    return { error };
  };

  return {
    data,
    loading,
    isOpen: checkIfOpen(),
    updateStatus
  };
}
