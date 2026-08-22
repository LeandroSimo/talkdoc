"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

interface ProcessingStatusProps {
  documentId: string;
}

export function ProcessingStatus({ documentId }: ProcessingStatusProps) {
  const router = useRouter();
  const [status, setStatus] = useState<string>("processing");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let intervalId: NodeJS.Timeout;

    const checkStatus = async () => {
      try {
        const response = await fetch(`http://localhost:8000/api/documents/${documentId}`);
        if (!response.ok) {
          throw new Error("Erro ao verificar status do documento");
        }
        
        const data = await response.json();
        setStatus(data.status);
        
        if (data.status === "error") {
          setError(data.error_message || "Erro desconhecido durante o processamento");
          clearInterval(intervalId);
        } else if (data.status === "ready") {
          clearInterval(intervalId);
          // Redireciona ou atualiza
          router.refresh();
        }
      } catch (err: any) {
        console.error(err);
      }
    };

    // Verificação inicial
    checkStatus();
    
    // Verifica a cada 2 segundos
    intervalId = setInterval(checkStatus, 2000);

    return () => clearInterval(intervalId);
  }, [documentId, router]);

  if (status === "ready") return null;

  if (status === "error") {
    return (
      <div className="glass-panel border-destructive/30 bg-destructive/5 rounded-xl p-6 text-center max-w-md mx-auto mt-10">
        <div className="w-12 h-12 rounded-full bg-destructive/20 text-destructive flex items-center justify-center mx-auto mb-4">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <h3 className="text-lg font-semibold text-destructive mb-2">Erro no processamento</h3>
        <p className="text-sm text-foreground/80 mb-6">{error}</p>
        <div className="flex items-center justify-center gap-3">
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors text-sm flex items-center gap-2 font-medium shadow-sm"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
              <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99" />
            </svg>
            Recarregar
          </button>
          <button
            onClick={() => router.push("/")}
            className="px-4 py-2 bg-secondary text-secondary-foreground rounded-lg hover:bg-secondary/80 transition-colors text-sm font-medium"
          >
            Voltar para Início
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-[50vh] max-w-md mx-auto">
      <div className="glass-panel p-8 rounded-2xl w-full flex flex-col items-center relative overflow-hidden">
        {/* Efeito shimmer */}
        <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-white/5 to-transparent" />
        
        <div className="relative w-20 h-20 mb-6">
          <div className="absolute inset-0 border-4 border-primary/20 rounded-full"></div>
          <div className="absolute inset-0 border-4 border-primary rounded-full border-t-transparent animate-spin"></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-8 h-8 text-primary">
              <path d="M19.5 21a3 3 0 003-3v-4.5a3 3 0 00-3-3h-15a3 3 0 00-3 3V18a3 3 0 003 3h15zM1.5 10.146V6a3 3 0 013-3h5.379a2.25 2.25 0 011.59.659l2.122 2.121c.14.141.331.22.53.22H19.5a3 3 0 013 3v1.146A4.483 4.483 0 0019.5 9h-15a4.483 4.483 0 00-3 1.146z" />
            </svg>
          </div>
        </div>
        
        <h3 className="text-xl font-medium mb-2 text-center text-gradient">Processando Documento</h3>
        <p className="text-center text-muted-foreground text-sm">
          Estamos extraindo o texto, criando os chunks e gerando os embeddings para o sistema RAG.
        </p>
        
        <div className="mt-8 w-full space-y-3">
          <div className="flex items-center gap-3 text-sm">
            <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center text-[10px]">✓</div>
            <span className="text-foreground/80">Upload concluído</span>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <div className="w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center border border-primary/30 relative">
              <div className="w-2 h-2 rounded-full bg-primary animate-ping"></div>
            </div>
            <span className="text-primary font-medium">Extraindo texto e gerando vetores...</span>
          </div>
          <div className="flex items-center gap-3 text-sm opacity-40">
            <div className="w-5 h-5 rounded-full border border-border flex items-center justify-center"></div>
            <span>Pronto para uso</span>
          </div>
        </div>
      </div>
    </div>
  );
}
