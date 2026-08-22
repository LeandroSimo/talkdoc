"use client";

import { useState, useCallback } from "react";

interface UploadZoneProps {
  onUploadStart: () => void;
  onUploadSuccess: (documentId: string) => void;
  onUploadError: (error: string) => void;
}

export function UploadZone({ onUploadStart, onUploadSuccess, onUploadError }: UploadZoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragging(true);
    } else if (e.type === "dragleave") {
      setIsDragging(false);
    }
  }, []);

  const processFile = async (file: File) => {
    if (file.type !== "application/pdf") {
      onUploadError("Por favor, envie apenas arquivos PDF.");
      return;
    }
    
    // Limite de 20MB
    if (file.size > 20 * 1024 * 1024) {
      onUploadError("O arquivo deve ter no máximo 20MB.");
      return;
    }

    setIsUploading(true);
    onUploadStart();

    const formData = new FormData();
    formData.append("file", file);

    try {
      // Usamos porta 8000 para a API no ambiente local docker
      const response = await fetch("http://localhost:8000/api/documents/upload", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.detail || "Falha ao enviar arquivo");
      }

      const data = await response.json();
      onUploadSuccess(data.id);
    } catch (error: any) {
      onUploadError(error.message || "Ocorreu um erro ao enviar o arquivo");
    } finally {
      setIsUploading(false);
    }
  };

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);

      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
        processFile(e.dataTransfer.files[0]);
      }
    },
    []
  );

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  return (
    <div
      className={`glass-panel rounded-xl p-10 flex flex-col items-center justify-center border-2 border-dashed transition-all duration-300 ${
        isDragging
          ? "border-primary bg-primary/10 scale-[1.02]"
          : "border-border hover:border-primary/50 hover:bg-white/[0.02]"
      }`}
      onDragEnter={handleDrag}
      onDragLeave={handleDrag}
      onDragOver={handleDrag}
      onDrop={handleDrop}
    >
      <div className="w-16 h-16 mb-4 rounded-full bg-primary/20 flex items-center justify-center text-primary">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={1.5}
          stroke="currentColor"
          className="w-8 h-8"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"
          />
        </svg>
      </div>

      <h3 className="text-xl font-semibold mb-2">Envie seu documento PDF</h3>
      <p className="text-muted-foreground text-center mb-6 max-w-sm">
        Arraste e solte o arquivo aqui, ou clique para selecionar. O arquivo será analisado para uso no chat.
      </p>

      <input
        type="file"
        id="file-upload"
        className="hidden"
        accept=".pdf"
        onChange={handleChange}
        disabled={isUploading}
      />
      <label
        htmlFor="file-upload"
        className={`px-6 py-3 rounded-lg font-medium cursor-pointer transition-all ${
          isUploading
            ? "bg-muted text-muted-foreground cursor-not-allowed"
            : "bg-primary text-primary-foreground hover:bg-primary/90 shadow-[0_0_20px_rgba(59,130,246,0.3)] hover:shadow-[0_0_25px_rgba(59,130,246,0.5)]"
        }`}
      >
        {isUploading ? "Enviando..." : "Selecionar arquivo"}
      </label>
    </div>
  );
}
