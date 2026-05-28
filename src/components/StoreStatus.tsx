import { useStoreStatus } from "@/hooks/use-store-status";
import { motion, AnimatePresence } from "framer-motion";
import { Clock, CheckCircle2, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface StoreStatusProps {
  className?: string;
  showIcon?: boolean;
  variant?: "header" | "footer" | "hero";
}

export function StoreStatus({ className, showIcon = true, variant = "header" }: StoreStatusProps) {
  const { data, isOpen, loading } = useStoreStatus();

  if (loading) return null;

  const statusColor = isOpen ? data.colors.open : data.colors.closed;
  const statusMessage = isOpen ? data.messages.open : data.messages.closed;

  return (
    <div 
      className={cn(
        "flex items-center gap-3 px-5 py-2 rounded-full backdrop-blur-md border transition-all duration-500",
        className
      )}
      style={{ 
        backgroundColor: `${statusColor}15`,
        borderColor: `${statusColor}40`,
        boxShadow: `0 0 25px ${statusColor}20, inset 0 0 10px ${statusColor}10`
      }}
    >
      <div className="relative flex items-center justify-center">
        {/* Outer pulse */}
        <motion.div
          animate={{
            scale: [1, 1.5, 1],
            opacity: [0.3, 0, 0.3],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute size-3 rounded-full"
          style={{ backgroundColor: statusColor }}
        />
        
        {/* Inner dot */}
        <div 
          className={cn("size-2 rounded-full relative z-10")}
          style={{ 
            backgroundColor: statusColor,
            boxShadow: `0 0 12px ${statusColor}`
          }}
        />
      </div>

      <div className="flex flex-col">
        <span 
          className="text-[10px] font-black uppercase tracking-[0.2em] leading-none mb-0.5"
          style={{ color: statusColor }}
        >
          {statusMessage}
        </span>
        <div className="flex items-center gap-1.5 opacity-40">
           {isOpen ? (
             <span className="text-[8px] font-bold text-white uppercase tracking-widest">Disponível agora</span>
           ) : (
             <span className="text-[8px] font-bold text-white uppercase tracking-widest">Voltamos em breve</span>
           )}
        </div>
      </div>
    </div>
  );
}
