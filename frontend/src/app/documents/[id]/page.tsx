"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { ProcessingStatus } from "@/components/ProcessingStatus";
import { ChatWindow } from "@/components/ChatWindow";

export default function DocumentChatPage() {
  const params = useParams();
  const documentId = (params?.id as string) || "";
  
  const [isReady, setIsReady] = useState(false);
  const [initialMessages, setInitialMessages] = useState([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const checkDocument = async () => {
      try {
        const response = await fetch(`http://localhost:8000/api/documents/${documentId}`);
        if (!response.ok) throw new Error("Documento não encontrado");
        
        const data = await response.json();
        
        if (data.status === "ready") {
          // Busca as mensagens existentes
          const msgResponse = await fetch(`http://localhost:8000/api/documents/${documentId}/messages`);
          if (msgResponse.ok) {
            const messages = await msgResponse.json();
            setInitialMessages(messages);
          }
          setIsReady(true);
        } else if (data.status === "error") {
          setError("Este documento falhou no processamento.");
        }
      } catch (err: any) {
        setError(err.message);
      }
    };

    if (!isReady && !error) {
      checkDocument();
      const intervalId = setInterval(() => {
        if (!isReady && !error) checkDocument();
      }, 3000);
      return () => clearInterval(intervalId);
    }
  }, [documentId, isReady, error]);

  if (error) {
    return (
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="glass-panel border-destructive/30 bg-destructive/5 p-8 rounded-2xl text-center max-w-md mx-auto">
          <div className="w-12 h-12 rounded-full bg-destructive/20 text-destructive flex items-center justify-center mx-auto mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-destructive mb-2">Erro ao carregar documento</h3>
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
              onClick={() => (window.location.href = "/")}
              className="px-4 py-2 bg-secondary text-secondary-foreground rounded-lg hover:bg-secondary/80 transition-colors text-sm font-medium"
            >
              Voltar para Início
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!isReady) {
    return <ProcessingStatus documentId={documentId} />;
  }

  return (
    <div className="flex-1 p-4 md:p-6 pb-0 overflow-hidden h-[calc(100vh-4rem)]">
      <div className="max-w-5xl mx-auto h-full flex flex-col pb-4">
        <ChatWindow documentId={documentId} initialMessages={initialMessages} />
      </div>
    </div>
  );
}
