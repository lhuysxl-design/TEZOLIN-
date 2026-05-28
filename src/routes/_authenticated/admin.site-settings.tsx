import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { Save, Palette, Globe, Image as ImageIcon, Instagram, MessageCircle, Mail, MapPin, Clock, Calendar, CheckCircle2, AlertCircle } from "lucide-react";
import { ImageUpload } from "@/components/ImageUpload";
import { useStoreStatus } from "@/hooks/use-store-status";
import { Switch } from "@/components/ui/switch";

export const Route = createFileRoute("/_authenticated/admin/site-settings")({
  component: AdminSiteSettings,
});

function AdminSiteSettings() {
  const [settings, setSettings] = useState<Record<string, any>>({
    branding: { logo_url: "", favicon_url: "", primary_color: "#e94560" },
    social: { instagram: "tezolinpresentes", whatsapp: "5594992187061" },
    contact: { email: "contato@tezolin.com", address: "Canaã dos Carajás, PA" },
  });
  const { data: storeStatus, updateStatus: saveStoreStatus } = useStoreStatus();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function fetchSettings() {
      const { data, error } = await supabase.from("site_settings").select("*");
      if (!error && data) {
        const s: Record<string, any> = { ...settings };
        data.forEach((row) => {
          s[row.key] = row.value;
        });
        setSettings(s);
      }
      setLoading(false);
    }
    fetchSettings();
  }, []);

  const handleSave = async (key: string) => {
    setSaving(true);
    const { error } = await supabase.from("site_settings").upsert({
      key,
      value: settings[key],
    });
    setSaving(false);
    if (error) toast.error("Erro ao salvar: " + error.message);
    else toast.success("Configurações de " + key + " salvas!");
  };


  if (loading) return <div className="p-20 text-center animate-pulse">Carregando configurações...</div>;

  return (
    <div className="space-y-8 max-w-5xl animate-in fade-in duration-700">
      <div>
        <h1 className="font-display text-5xl font-black uppercase tracking-tighter">Identidade & <span className="text-magenta">Global</span></h1>
        <p className="text-white/40 mt-2 text-lg font-medium">Controle a alma visual e os pontos de contato da marca.</p>
      </div>

      <Tabs defaultValue="branding" className="space-y-8">
        <TabsList className="bg-white/5 border border-white/10 p-1 h-14 rounded-2xl">
          <TabsTrigger value="branding" className="rounded-xl px-8 h-full font-bold uppercase tracking-widest text-[10px] data-[state=active]:bg-magenta data-[state=active]:text-white">
            <Palette className="size-4 mr-2" /> Branding
          </TabsTrigger>
          <TabsTrigger value="social" className="rounded-xl px-8 h-full font-bold uppercase tracking-widest text-[10px] data-[state=active]:bg-magenta data-[state=active]:text-white">
            <Globe className="size-4 mr-2" /> Redes & Contato
          </TabsTrigger>
          <TabsTrigger value="store" className="rounded-xl px-8 h-full font-bold uppercase tracking-widest text-[10px] data-[state=active]:bg-magenta data-[state=active]:text-white">
            <Clock className="size-4 mr-2" /> Funcionamento
          </TabsTrigger>
        </TabsList>

        <TabsContent value="branding" className="space-y-6">
          <div className="glass-strong rounded-[2.5rem] p-10 border-white/5 space-y-8">
             <div className="grid md:grid-cols-2 gap-10">
                <div className="space-y-4">
                   <ImageUpload 
                     bucket="branding"
                     currentUrl={settings.branding.logo_url}
                     onUploadComplete={(url) => setSettings(prev => ({
                       ...prev,
                       branding: { ...prev.branding, logo_url: url }
                     }))}
                     label="Logotipo Principal"
                   />
                </div>

                <div className="space-y-4">
                   <ImageUpload 
                     bucket="branding"
                     currentUrl={settings.branding.favicon_url}
                     onUploadComplete={(url) => setSettings(prev => ({
                       ...prev,
                       branding: { ...prev.branding, favicon_url: url }
                     }))}
                     label="Favicon (Ícone do Navegador)"
                   />
                </div>
             </div>

             <div className="pt-6 border-t border-white/5 flex justify-end">
                <Button variant="neon" size="xl" className="rounded-2xl px-12 h-16 font-black uppercase tracking-widest" onClick={() => handleSave('branding')} disabled={saving}>
                   <Save className="size-5 mr-3" /> Salvar Branding
                </Button>
             </div>
          </div>
        </TabsContent>

        <TabsContent value="social" className="space-y-6">
          <div className="glass-strong rounded-[2.5rem] p-10 border-white/5 space-y-10">
             <div className="grid md:grid-cols-2 gap-8">
                <div className="space-y-3">
                   <Label className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-white/40">
                      <Instagram className="size-4 text-magenta" /> Instagram User
                   </Label>
                   <Input 
                     value={settings.social.instagram} 
                     onChange={e => setSettings(p => ({ ...p, social: { ...p.social, instagram: e.target.value } }))}
                     className="h-14 bg-white/[0.03] border-white/10 rounded-xl px-6"
                     placeholder="tezolinpresentes"
                   />
                </div>
                <div className="space-y-3">
                   <Label className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-white/40">
                      <MessageCircle className="size-4 text-green-500" /> WhatsApp (com DDD)
                   </Label>
                   <Input 
                     value={settings.social.whatsapp} 
                     onChange={e => setSettings(p => ({ ...p, social: { ...p.social, whatsapp: e.target.value } }))}
                     className="h-14 bg-white/[0.03] border-white/10 rounded-xl px-6"
                     placeholder="5594992187061"
                   />
                </div>
                <div className="space-y-3">
                   <Label className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-white/40">
                      <Mail className="size-4 text-blue" /> E-mail de Contato
                   </Label>
                   <Input 
                     value={settings.contact.email} 
                     onChange={e => setSettings(p => ({ ...p, contact: { ...p.contact, email: e.target.value } }))}
                     className="h-14 bg-white/[0.03] border-white/10 rounded-xl px-6"
                   />
                </div>
                <div className="space-y-3">
                   <Label className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-white/40">
                      <MapPin className="size-4 text-yellow" /> Endereço/Localização
                   </Label>
                   <Input 
                     value={settings.contact.address} 
                     onChange={e => setSettings(p => ({ ...p, contact: { ...p.contact, address: e.target.value } }))}
                     className="h-14 bg-white/[0.03] border-white/10 rounded-xl px-6"
                   />
                </div>
             </div>

             <div className="pt-6 border-t border-white/5 flex justify-end">
                <Button variant="neon" size="xl" className="rounded-2xl px-12 h-16 font-black uppercase tracking-widest" onClick={() => { handleSave('social'); handleSave('contact'); }} disabled={saving}>
                   <Save className="size-5 mr-3" /> Salvar Contatos
                </Button>
             </div>
          </div>
        </TabsContent>

        <TabsContent value="store" className="space-y-6">
          <div className="glass-strong rounded-[2.5rem] p-10 border-white/5 space-y-10">
            <div className="flex items-center justify-between p-6 bg-white/5 rounded-2xl border border-white/10">
              <div className="space-y-1">
                <Label className="text-sm font-black uppercase tracking-widest">Funcionamento Automático</Label>
                <p className="text-xs text-white/40">Alterna entre aberto e fechado baseado nos horários definidos.</p>
              </div>
              <Switch 
                checked={storeStatus.auto_schedule}
                onCheckedChange={(checked) => saveStoreStatus({ ...storeStatus, auto_schedule: checked })}
              />
            </div>

            {!storeStatus.auto_schedule && (
              <div className="flex items-center justify-between p-6 bg-magenta/5 rounded-2xl border border-magenta/20">
                <div className="space-y-1">
                  <Label className="text-sm font-black uppercase tracking-widest">Status Manual da Loja</Label>
                  <p className="text-xs text-white/40">Defina manualmente se a loja está aberta ou fechada no momento.</p>
                </div>
                <div className="flex items-center gap-4">
                   <span className={`text-[10px] font-black uppercase tracking-widest ${storeStatus.is_open ? 'text-green-500' : 'text-red-500'}`}>
                      {storeStatus.is_open ? 'Aberta' : 'Fechada'}
                   </span>
                   <Switch 
                    checked={storeStatus.is_open}
                    onCheckedChange={(checked) => saveStoreStatus({ ...storeStatus, is_open: checked })}
                  />
                </div>
              </div>
            )}

            <div className="grid md:grid-cols-3 gap-8">
              {/* Mon-Fri */}
              <div className="space-y-4 p-6 bg-white/[0.02] rounded-3xl border border-white/5">
                <Label className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-white/40">
                  <Calendar className="size-4 text-magenta" /> Segunda a Sexta
                </Label>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <span className="text-[10px] uppercase tracking-widest text-white/20">Abre</span>
                    <Input 
                      type="time" 
                      value={storeStatus.hours.mon_fri.open}
                      onChange={(e) => saveStoreStatus({
                        ...storeStatus,
                        hours: { ...storeStatus.hours, mon_fri: { ...storeStatus.hours.mon_fri, open: e.target.value } }
                      })}
                      className="bg-white/5 border-white/10"
                    />
                  </div>
                  <div className="space-y-2">
                    <span className="text-[10px] uppercase tracking-widest text-white/20">Fecha</span>
                    <Input 
                      type="time" 
                      value={storeStatus.hours.mon_fri.close}
                      onChange={(e) => saveStoreStatus({
                        ...storeStatus,
                        hours: { ...storeStatus.hours, mon_fri: { ...storeStatus.hours.mon_fri, close: e.target.value } }
                      })}
                      className="bg-white/5 border-white/10"
                    />
                  </div>
                </div>
              </div>

              {/* Saturday */}
              <div className="space-y-4 p-6 bg-white/[0.02] rounded-3xl border border-white/5">
                <Label className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-white/40">
                  <Calendar className="size-4 text-magenta" /> Sábado
                </Label>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <span className="text-[10px] uppercase tracking-widest text-white/20">Abre</span>
                    <Input 
                      type="time" 
                      value={storeStatus.hours.sat.open}
                      onChange={(e) => saveStoreStatus({
                        ...storeStatus,
                        hours: { ...storeStatus.hours, sat: { ...storeStatus.hours.sat, open: e.target.value } }
                      })}
                      className="bg-white/5 border-white/10"
                    />
                  </div>
                  <div className="space-y-2">
                    <span className="text-[10px] uppercase tracking-widest text-white/20">Fecha</span>
                    <Input 
                      type="time" 
                      value={storeStatus.hours.sat.close}
                      onChange={(e) => saveStoreStatus({
                        ...storeStatus,
                        hours: { ...storeStatus.hours, sat: { ...storeStatus.hours.sat, close: e.target.value } }
                      })}
                      className="bg-white/5 border-white/10"
                    />
                  </div>
                </div>
              </div>

              {/* Sunday */}
              <div className="space-y-4 p-6 bg-white/[0.02] rounded-3xl border border-white/5">
                <div className="flex items-center justify-between">
                  <Label className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-white/40">
                    <Calendar className="size-4 text-magenta" /> Domingo
                  </Label>
                  <div className="flex items-center gap-2">
                    <span className="text-[8px] uppercase tracking-widest text-white/20">Fechado</span>
                    <Switch 
                      checked={storeStatus.hours.sun.closed}
                      onCheckedChange={(checked) => saveStoreStatus({
                        ...storeStatus,
                        hours: { ...storeStatus.hours, sun: { ...storeStatus.hours.sun, closed: checked } }
                      })}
                    />
                  </div>
                </div>
                {!storeStatus.hours.sun.closed && (
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <span className="text-[10px] uppercase tracking-widest text-white/20">Abre</span>
                      <Input 
                        type="time" 
                        value={storeStatus.hours.sun.open || "08:00"}
                        onChange={(e) => saveStoreStatus({
                          ...storeStatus,
                          hours: { ...storeStatus.hours, sun: { ...storeStatus.hours.sun, open: e.target.value } }
                        })}
                        className="bg-white/5 border-white/10"
                      />
                    </div>
                    <div className="space-y-2">
                      <span className="text-[10px] uppercase tracking-widest text-white/20">Fecha</span>
                      <Input 
                        type="time" 
                        value={storeStatus.hours.sun.close || "13:00"}
                        onChange={(e) => saveStoreStatus({
                          ...storeStatus,
                          hours: { ...storeStatus.hours, sun: { ...storeStatus.hours.sun, close: e.target.value } }
                        })}
                        className="bg-white/5 border-white/10"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Custom Messages */}
            <div className="grid md:grid-cols-2 gap-8">
               <div className="space-y-4">
                  <Label className="text-xs font-black uppercase tracking-widest text-white/40">Mensagem: Aberto</Label>
                  <Input 
                    value={storeStatus.messages.open}
                    onChange={(e) => saveStoreStatus({
                      ...storeStatus,
                      messages: { ...storeStatus.messages, open: e.target.value }
                    })}
                    className="h-14 bg-white/[0.03] border-white/10 rounded-xl px-6"
                  />
               </div>
               <div className="space-y-4">
                  <Label className="text-xs font-black uppercase tracking-widest text-white/40">Mensagem: Fechado</Label>
                  <Input 
                    value={storeStatus.messages.closed}
                    onChange={(e) => saveStoreStatus({
                      ...storeStatus,
                      messages: { ...storeStatus.messages, closed: e.target.value }
                    })}
                    className="h-14 bg-white/[0.03] border-white/10 rounded-xl px-6"
                  />
               </div>
               <div className="space-y-4">
                  <Label className="text-xs font-black uppercase tracking-widest text-white/40">WhatsApp: Mensagem Aberto</Label>
                  <Input 
                    value={storeStatus.messages.whatsapp_open}
                    onChange={(e) => saveStoreStatus({
                      ...storeStatus,
                      messages: { ...storeStatus.messages, whatsapp_open: e.target.value }
                    })}
                    className="h-14 bg-white/[0.03] border-white/10 rounded-xl px-6"
                  />
               </div>
               <div className="space-y-4">
                  <Label className="text-xs font-black uppercase tracking-widest text-white/40">WhatsApp: Mensagem Fechado</Label>
                  <Input 
                    value={storeStatus.messages.whatsapp_closed}
                    onChange={(e) => saveStoreStatus({
                      ...storeStatus,
                      messages: { ...storeStatus.messages, whatsapp_closed: e.target.value }
                    })}
                    className="h-14 bg-white/[0.03] border-white/10 rounded-xl px-6"
                  />
               </div>
            </div>

            {/* Custom Colors */}
            <div className="grid md:grid-cols-2 gap-8">
               <div className="space-y-4">
                  <Label className="text-xs font-black uppercase tracking-widest text-white/40">Cor do Indicador: Aberto</Label>
                  <div className="flex gap-4">
                    <Input 
                      type="color"
                      value={storeStatus.colors.open}
                      onChange={(e) => saveStoreStatus({
                        ...storeStatus,
                        colors: { ...storeStatus.colors, open: e.target.value }
                      })}
                      className="h-14 w-20 bg-white/[0.03] border-white/10 rounded-xl px-1"
                    />
                    <Input 
                      value={storeStatus.colors.open}
                      onChange={(e) => saveStoreStatus({
                        ...storeStatus,
                        colors: { ...storeStatus.colors, open: e.target.value }
                      })}
                      className="h-14 flex-1 bg-white/[0.03] border-white/10 rounded-xl px-6"
                    />
                  </div>
               </div>
               <div className="space-y-4">
                  <Label className="text-xs font-black uppercase tracking-widest text-white/40">Cor do Indicador: Fechado</Label>
                  <div className="flex gap-4">
                    <Input 
                      type="color"
                      value={storeStatus.colors.closed}
                      onChange={(e) => saveStoreStatus({
                        ...storeStatus,
                        colors: { ...storeStatus.colors, closed: e.target.value }
                      })}
                      className="h-14 w-20 bg-white/[0.03] border-white/10 rounded-xl px-1"
                    />
                    <Input 
                      value={storeStatus.colors.closed}
                      onChange={(e) => saveStoreStatus({
                        ...storeStatus,
                        colors: { ...storeStatus.colors, closed: e.target.value }
                      })}
                      className="h-14 flex-1 bg-white/[0.03] border-white/10 rounded-xl px-6"
                    />
                  </div>
               </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
