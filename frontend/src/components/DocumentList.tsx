"use client";

import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";

interface Document {
  id: string;
  original_name: string;
  status: "uploading" | "processing" | "ready" | "error";
  total_pages: number;
  created_at: string;
  error_message?: string;
}

interface DocumentListProps {
  documents: Document[];
  onDelete: (doc: Document) => void;
}

export function DocumentList({ documents, onDelete }: DocumentListProps) {
  if (documents.length === 0) {
    return (
      <div className="glass-panel rounded-xl p-8 text-center text-muted-foreground">
        Nenhum documento processado ainda. Envie um PDF para começar.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-medium px-1">Seus Documentos</h3>
      <div className="grid gap-3">
        {documents.map((doc) => (
          <div
            key={doc.id}
            className="glass rounded-xl p-4 flex items-center justify-between group hover:bg-white/[0.03] transition-colors"
          >
            <div className="flex items-center gap-4 truncate">
              <div
                className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                  doc.status === "ready"
                    ? "bg-primary/20 text-primary"
                    : doc.status === "error"
                    ? "bg-destructive/20 text-destructive"
                    : "bg-amber-500/20 text-amber-500 animate-pulse"
                }`}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={1.5}
                  stroke="currentColor"
                  className="w-5 h-5"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z"
                  />
                </svg>
              </div>

              <div className="min-w-0 flex-1">
                <p className="font-medium truncate text-foreground/90">
                  {doc.original_name}
                </p>
                <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1">
                  <span suppressHydrationWarning>
                    {formatDistanceToNow(new Date(doc.created_at), {
                      addSuffix: true,
                      locale: ptBR,
                    })}
                  </span>
                  {doc.status === "ready" && (
                    <>
                      <span className="w-1 h-1 rounded-full bg-border" />
                      <span>{doc.total_pages} páginas</span>
                    </>
                  )}
                  <span className="w-1 h-1 rounded-full bg-border" />
                  <span
                    className={
                      doc.status === "ready"
                        ? "text-emerald-500"
                        : doc.status === "error"
                        ? "text-destructive"
                        : "text-amber-500"
                    }
                  >
                    {doc.status === "ready"
                      ? "Pronto"
                      : doc.status === "error"
                      ? "Erro"
                      : "Processando..."}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
              {doc.status === "ready" && (
                <Link
                  href={`/documents/${doc.id}`}
                  className="p-2 bg-primary/10 hover:bg-primary/20 text-primary rounded-lg transition-colors"
                  title="Abrir Chat"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={1.5}
                    stroke="currentColor"
                    className="w-5 h-5"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.129.166 2.27.293 3.423.379.35.026.67.21.865.501L12 21l2.755-4.133a1.14 1.14 0 01.865-.501 48.172 48.172 0 003.423-.379c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0012 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018z"
                    />
                  </svg>
                </Link>
              )}
              <button
                onClick={() => onDelete(doc)}
                className="p-2 bg-destructive/10 hover:bg-destructive/20 text-destructive rounded-lg transition-colors"
                title="Excluir"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={1.5}
                  stroke="currentColor"
                  className="w-5 h-5"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
