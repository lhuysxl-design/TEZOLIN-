import { createFileRoute } from "@tanstack/react-router";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { supabase } from "@/integrations/supabase/client";
import { useEffect, useState } from "react";

export const Route = createFileRoute("/faq")({
  head: () => ({
    meta: [
      { title: "FAQ — TEZOLIN Presentes & Personalizados" },
      { name: "description", content: "Perguntas frequentes sobre prazos, personalização, envio de fotos, orçamento e entrega." },
      { property: "og:title", content: "FAQ TEZOLIN" },
      { property: "og:description", content: "Tire suas dúvidas sobre nossos presentes personalizados." },
    ],
  }),
  component: FAQ,
});

type FAQItem = {
  id: string;
  question: string;
  answer: string;
};

function FAQ() {
  const [items, setItems] = useState<FAQItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const { data } = await supabase
        .from("faq")
        .select("*")
        .order("sort_order", { ascending: true });
      if (data) setItems(data);
      setLoading(false);
    };
    load();
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-6 py-24 md:py-40">
      <div className="text-center mb-24">
        <h1 className="font-display text-5xl md:text-[8rem] font-black uppercase tracking-tighter leading-none mb-8">
          DÚVIDAS <br /><span className="text-gradient-brand">FREQUENTES</span>
        </h1>
        <p className="text-white/40 text-lg md:text-2xl font-medium max-w-2xl mx-auto tracking-tight">Tudo o que você precisa saber para criar o seu presente perfeito.</p>
      </div>

      <Accordion type="single" collapsible className="max-w-4xl mx-auto space-y-4">
        {loading ? (
          <div className="p-8 text-center animate-pulse text-white/20">Carregando perguntas...</div>
        ) : items.length > 0 ? (
          items.map((f, i) => (
            <AccordionItem key={f.id} value={f.id} className="border-none">
              <AccordionTrigger className="glass-strong rounded-[1.5rem] px-8 py-6 font-display font-bold text-xl text-left hover:text-magenta transition-all data-[state=open]:rounded-b-none border border-white/5 data-[state=open]:border-magenta/20 shadow-xl [&>svg]:size-6">
                {f.question}
              </AccordionTrigger>
              <AccordionContent className="glass rounded-b-[1.5rem] px-8 py-8 text-white/50 text-lg font-medium whitespace-pre-wrap border border-t-0 border-white/5 leading-relaxed">
                {f.answer}
              </AccordionContent>
            </AccordionItem>
          ))
        ) : (
          <div className="p-20 text-center glass rounded-[2.5rem] border-dashed border-white/10 text-white/20">
             Nenhuma pergunta encontrada no momento.
          </div>
        )}
      </Accordion>
    </div>
  );
}
