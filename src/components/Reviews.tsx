import { useState, useEffect } from "react";
import { Star, MessageSquarePlus, MapPin, Calendar, CheckCircle2, XCircle, Trash2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { useSiteContent } from "@/hooks/use-site-data";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Label } from "@/components/ui/label";

interface Review {
  id: string;
  customer_name: string;
  customer_city: string | null;
  rating: number;
  comment: string;
  status: 'pending' | 'approved' | 'hidden';
  created_at: string;
}

export function CustomerReviews() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const { content } = useSiteContent("reviews");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const reviewsText = content || {
    title: "Voz de quem Confia",
    description: "Experiências reais de clientes que escolheram transformar seus momentos conosco."
  };

  // Form state
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  const fetchReviews = async () => {
    const { data, error } = await supabase
      .from("reviews")
      .select("*")
      .eq("status", "approved")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching reviews:", error);
    } else {
      setReviews((data as any) || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !comment || rating < 1) {
      toast.error("Por favor, preencha todos os campos obrigatórios.");
      return;
    }

    setSubmitting(true);
    const { error } = await supabase.from("reviews").insert({
      customer_name: name,
      customer_city: city || null,
      rating,
      comment,
      status: "pending", // Needs moderation
    });

    setSubmitting(false);
    if (error) {
      toast.error("Erro ao enviar avaliação. Tente novamente.");
    } else {
      toast.success("Avaliação enviada com sucesso! Ela aparecerá no site após aprovação.");
      setIsDialogOpen(false);
      setName("");
      setCity("");
      setRating(5);
      setComment("");
    }
  };

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 py-24">
      
      <div className="text-center mb-16 max-w-2xl mx-auto">
        <h2 className="font-display text-4xl md:text-6xl font-bold tracking-tight mb-6">
          {reviewsText.title.split(' ').slice(0, -1).join(' ')} <span className="text-white/30 italic">{reviewsText.title.split(' ').slice(-1)}</span>
        </h2>
        <p className="text-white/40 text-lg mb-10 leading-relaxed">
          {reviewsText.description}
        </p>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button variant="neon" size="lg" className="gap-2">
              <MessageSquarePlus className="size-5" /> Deixar uma Avaliação
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px] glass-strong border-white/10 backdrop-blur-xl">
            <DialogHeader>
              <DialogTitle className="text-2xl font-display font-bold">Sua Avaliação</DialogTitle>
              <DialogDescription>
                Conte-nos sua experiência com a TEZOLIN.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-6 pt-4">
              <div className="space-y-2">
                <Label htmlFor="name">Seu Nome *</Label>
                <Input
                  id="name"
                  placeholder="Ex: Mariana Silva"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="bg-white/5 border-white/10 focus:border-magenta/50"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="city">Cidade (Opcional)</Label>
                <Input
                  id="city"
                  placeholder="Ex: Canaã dos Carajás - PA"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="bg-white/5 border-white/10 focus:border-magenta/50"
                />
              </div>

              <div className="space-y-3">
                <Label>Sua Nota *</Label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className="transition-transform hover:scale-110 active:scale-95"
                    >
                      <Star
                        className={`size-8 ${
                          star <= rating
                            ? "text-yellow fill-yellow drop-shadow-[0_0_8px_rgba(255,215,0,0.4)]"
                            : "text-white/20"
                        } transition-colors`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="comment">Seu Comentário *</Label>
                <Textarea
                  id="comment"
                  placeholder="Conte o que achou dos produtos e do atendimento..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  className="bg-white/5 border-white/10 focus:border-magenta/50 min-h-[120px]"
                  required
                />
              </div>

              <Button
                type="submit"
                variant="neon"
                className="w-full h-12 text-base"
                disabled={submitting}
              >
                {submitting ? "Enviando..." : "Enviar Avaliação"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="glass rounded-2xl p-6 h-48 animate-pulse" />
          ))}
        </div>
      ) : reviews.length === 0 ? (
        <div className="text-center py-10 glass rounded-3xl border-dashed border-white/10">
          <p className="text-muted-foreground">Nenhuma avaliação ainda. Seja o primeiro a avaliar!</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence mode="popLayout">
            {reviews.map((review, index) => (
              <motion.div
                key={review.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="group glass p-8 rounded-2xl hover:border-magenta/20 transition-all duration-300 flex flex-col justify-between border-white/5 relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity">
                  <MessageSquarePlus className="size-12 text-magenta" />
                </div>
                
                <div className="relative z-10">
                  <div className="flex gap-1 mb-6">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`size-3.5 ${
                          i < review.rating ? "text-yellow fill-yellow shadow-yellow" : "text-white/10"
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-foreground/90 font-medium text-lg leading-relaxed mb-8">
                    "{review.comment}"
                  </p>
                </div>
                <div className="flex items-center justify-between mt-auto pt-6 border-t border-white/5 relative z-10">
                  <div className="flex flex-col">
                    <span className="font-display font-bold text-white tracking-tight">
                      {review.customer_name}
                    </span>
                    {review.customer_city && (
                      <span className="text-[10px] text-muted-foreground flex items-center gap-1.5 font-bold uppercase tracking-widest mt-1">
                        <MapPin className="size-3 text-magenta" /> {review.customer_city}
                      </span>
                    )}
                  </div>
                  <div className="text-[10px] font-bold text-muted-foreground/40 flex items-center gap-1.5 uppercase tracking-widest">
                    <Calendar className="size-3" />
                    {new Date(review.created_at).toLocaleDateString("pt-BR")}
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </section>
  );
}

export function AdminReviews() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchAllReviews = async () => {
    const { data, error } = await supabase
      .from("reviews")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      toast.error("Erro ao carregar avaliações.");
    } else {
      setReviews((data as any) || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchAllReviews();
  }, []);

  const updateStatus = async (id: string, newStatus: 'approved' | 'hidden') => {
    const { error } = await supabase
      .from("reviews")
      .update({ status: newStatus })
      .eq("id", id);

    if (error) {
      toast.error("Erro ao atualizar status.");
    } else {
      toast.success(newStatus === 'approved' ? "Avaliação aprovada" : "Avaliação ocultada");
      setReviews(reviews.map((r) => (r.id === id ? { ...r, status: newStatus } : r)));
    }
  };

  const deleteReview = async (id: string) => {
    if (!confirm("Tem certeza que deseja excluir esta avaliação?")) return;

    const { error } = await supabase.from("reviews").delete().eq("id", id);

    if (error) {
      toast.error("Erro ao excluir avaliação.");
    } else {
      toast.success("Avaliação excluída");
      setReviews(reviews.filter((r) => r.id !== id));
    }
  };

  if (loading) return <div className="p-8 text-center">Carregando...</div>;

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-display font-bold">Gerenciar Avaliações</h1>
        <div className="text-sm text-muted-foreground">
          {reviews.filter(r => r.status === 'pending').length} pendentes de aprovação
        </div>
      </div>

      <div className="grid gap-4">
        {reviews.length === 0 ? (
          <div className="text-center py-20 glass rounded-3xl">
            <p className="text-muted-foreground">Nenhuma avaliação recebida ainda.</p>
          </div>
        ) : (
          reviews.map((review) => (
            <div
              key={review.id}
              className={`glass p-5 rounded-xl border-l-4 transition-all ${
                review.status === 'approved' ? "border-l-green/50" : 
                review.status === 'hidden' ? "border-l-red/50 bg-white/5 opacity-60" :
                "border-l-yellow/50 bg-white/5"
              } flex flex-col md:flex-row md:items-center gap-6`}
            >
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <span className="font-bold text-lg">{review.customer_name}</span>
                  <div className="flex gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`size-3 ${
                          i < review.rating ? "text-yellow fill-yellow" : "text-white/10"
                        }`}
                      />
                    ))}
                  </div>
                  {review.status === 'pending' && (
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-yellow/20 text-yellow uppercase tracking-wider">
                      Pendente
                    </span>
                  )}
                  {review.status === 'hidden' && (
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-red/20 text-red-400 uppercase tracking-wider">
                      Oculto
                    </span>
                  )}
                </div>
                <p className="text-sm text-foreground/80 mb-2">{review.comment}</p>
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <MapPin className="size-3" /> {review.customer_city || "Não informada"}
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar className="size-3" />
                    {new Date(review.created_at).toLocaleDateString("pt-BR")}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {review.status !== 'approved' && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => updateStatus(review.id, 'approved')}
                    className="gap-1.5 bg-green/10 text-green border-green/30 hover:bg-green/20"
                  >
                    <CheckCircle2 className="size-4" /> Aprovar
                  </Button>
                )}
                {review.status !== 'hidden' && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => updateStatus(review.id, 'hidden')}
                    className="gap-1.5 hover:bg-yellow/10 hover:text-yellow hover:border-yellow/30"
                  >
                    <XCircle className="size-4" /> Ocultar
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => deleteReview(review.id)}
                  className="text-red-400 hover:text-red-300 hover:bg-red-400/10"
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
