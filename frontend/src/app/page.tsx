"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { UploadZone } from "@/components/UploadZone";
import { DocumentList } from "@/components/DocumentList";
import { DeleteConfirmModal } from "@/components/DeleteConfirmModal";

interface DocumentItem {
  id: string;
  original_name: string;
  status: "uploading" | "processing" | "ready" | "error";
  total_pages: number;
  created_at: string;
  error_message?: string;
}

export default function Home() {
  const router = useRouter();
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [docToDelete, setDocToDelete] = useState<DocumentItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchDocuments = useCallback(async () => {
    try {
      const response = await fetch("http://localhost:8000/api/documents");
      if (response.ok) {
        const data = await response.json();
        setDocuments(data);
      }
    } catch (err) {
      console.error("Failed to fetch documents", err);
    }
  }, []);

  useEffect(() => {
    fetchDocuments();
    // Verifica as atualizações de status a cada 5 segundos
    const intervalId = setInterval(fetchDocuments, 5000);
    return () => clearInterval(intervalId);
  }, [fetchDocuments]);

  const handleUploadStart = () => {
    setError(null);
  };

  const handleUploadSuccess = (documentId: string) => {
    fetchDocuments();
    router.push(`/documents/${documentId}`);
  };

  const handleUploadError = (errMessage: string) => {
    setError(errMessage);
  };

  const handleDeleteRequest = (doc: DocumentItem) => {
    setDocToDelete(doc);
  };

  const handleConfirmDelete = async () => {
    if (!docToDelete) return;

    setIsDeleting(true);
    try {
      const response = await fetch(`http://localhost:8000/api/documents/${docToDelete.id}`, {
        method: "DELETE",
      });
      
      if (response.ok) {
        setDocToDelete(null);
        fetchDocuments();
      } else {
        const errData = await response.json().catch(() => ({}));
        setError(errData.detail || "Erro ao excluir o documento.");
        setDocToDelete(null);
      }
    } catch (err) {
      setError("Erro ao conectar com o servidor para excluir o documento.");
      setDocToDelete(null);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-8 pt-6">
      <div className="max-w-4xl mx-auto space-y-10">
        
        {/* Seção de Cabeçalho */}
        <div className="text-center space-y-4 py-8">
          <div className="inline-flex items-center justify-center p-3 bg-primary/10 text-primary rounded-2xl mb-2">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-8 h-8">
              <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 8.511c.884.284 1.5 1.128 1.5 2.097v4.286c0 1.136-.847 2.1-1.98 2.193-.34.027-.68.052-1.02.072v3.091l-3-3c-1.354 0-2.694-.055-4.02-.163a2.115 2.115 0 01-.825-.242m9.345-8.334a2.126 2.126 0 00-.476-.095 48.64 48.64 0 00-8.048 0c-1.131.094-1.976 1.057-1.976 2.192v4.286c0 .837.46 1.58 1.155 1.951m9.345-8.334V6.637c0-1.621-1.152-3.026-2.76-3.235A48.455 48.455 0 0011.25 3c-2.115 0-4.198.137-6.24.402-1.608.209-2.76 1.614-2.76 3.235v6.226c0 1.621 1.152 3.026 2.76 3.235.577.075 1.157.14 1.74.194V21l4.155-4.155" />
            </svg>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
            Seu <span className="text-gradient">Assistente Pessoal</span> para Documentos
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Faça upload de PDFs e converse com o conteúdo deles instantaneamente usando IA baseada em RAG (Retrieval-Augmented Generation).
          </p>
        </div>

        {/* Alerta de Erro */}
        {error && (
          <div className="bg-destructive/10 border border-destructive/20 text-destructive px-4 py-3 rounded-xl flex items-start gap-3">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 shrink-0 mt-0.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <p className="text-sm">{error}</p>
          </div>
        )}

        {/* Área de Upload */}
        <UploadZone 
          onUploadStart={handleUploadStart}
          onUploadSuccess={handleUploadSuccess}
          onUploadError={handleUploadError}
        />

        {/* Lista de Documentos */}
        <div className="pt-4">
          <DocumentList documents={documents} onDelete={handleDeleteRequest} />
        </div>
        
      </div>

      {/* Modal de Confirmação de Exclusão */}
      <DeleteConfirmModal
        isOpen={!!docToDelete}
        documentName={docToDelete?.original_name || ""}
        isDeleting={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => !isDeleting && setDocToDelete(null)}
      />
    </div>
  );
}
