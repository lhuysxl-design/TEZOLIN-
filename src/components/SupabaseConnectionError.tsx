import { AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

interface SupabaseConnectionErrorProps {
  missingVars?: string[];
}

export function SupabaseConnectionError({ missingVars }: SupabaseConnectionErrorProps) {
  const handleReload = () => {
    window.location.reload();
  };

  return (
    <div className="flex items-center justify-center min-h-[60vh] p-4">
      <Card className="w-full max-w-md border-red-200 bg-red-50/50">
        <CardHeader>
          <div className="flex items-center gap-2 text-red-600 mb-2">
            <AlertTriangle className="h-6 w-6" />
            <CardTitle>Erro de Conexão</CardTitle>
          </div>
          <CardDescription className="text-red-700 font-medium">
            Não foi possível conectar ao banco de dados Supabase.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-red-600">
            {missingVars && missingVars.length > 0 
              ? `As seguintes variáveis de ambiente estão ausentes: ${missingVars.join(", ")}. Certifique-se de configurar VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY no seu ambiente de hospedagem.`
              : "Verifique se a integração com o Supabase está ativa e se as chaves VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY estão configuradas corretamente."}
          </p>
          <div className="p-3 bg-white/50 rounded-lg border border-red-100">
            <h4 className="text-xs font-semibold text-red-800 uppercase tracking-wider mb-2">Como resolver:</h4>
            <ul className="text-xs text-red-700 space-y-1 list-disc pl-4">
              <li>Verifique a conexão no painel do Lovable Cloud</li>
              <li>Certifique-se de que o projeto Supabase está ativo</li>
              <li>Tente recarregar a página</li>
            </ul>
          </div>
        </CardContent>
        <CardFooter>
          <Button 
            onClick={handleReload} 
            variant="destructive" 
            className="w-full gap-2"
          >
            <RefreshCw className="h-4 w-4" />
            Tentar Novamente
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
