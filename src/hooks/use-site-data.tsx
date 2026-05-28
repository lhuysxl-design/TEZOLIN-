import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

export function useSiteSettings() {
  const [settings, setSettings] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchSettings() {
      const { data, error } = await supabase.from("site_settings" as any).select("*");
      if (!error && data) {
        const s: Record<string, any> = {};
        data.forEach((row: any) => {
          s[row.key] = row.value;
        });
        setSettings(s);
      }
      setLoading(false);
    }
    fetchSettings();
  }, []);

  const updateSetting = async (key: string, value: any) => {
    const { error } = await supabase.from("site_settings" as any).upsert({ key, value });
    if (!error) {
      setSettings((prev) => ({ ...prev, [key]: value }));
    }
    return { error };
  };

  return { settings, loading, updateSetting };
}

export function useSiteContent(section: string) {
  const [content, setContent] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchContent() {
      const { data, error } = await supabase
        .from("site_content" as any)
        .select("*")
        .eq("section", section)
        .single();
      if (!error && data) {
        // @ts-ignore
        setContent(data.content);
      }
      setLoading(false);
    }
    fetchContent();
  }, [section]);

  const updateContent = async (newContent: any) => {
    const { error } = await supabase
      .from("site_content" as any)
      .upsert({ section, content: newContent }, { onConflict: "section" });
    if (!error) {
      setContent(newContent);
    }
    return { error };
  };

  return { content, loading, updateContent };
}
