"use client";

interface Source {
  page: number;
  content: string;
  score: number;
}

interface SourceCardProps {
  source: Source;
  index: number;
}

export function SourceCard({ source, index }: SourceCardProps) {
  // Heurística simples para calcular a porcentagem de relevância com base na distância L2
  // A distância do Chroma DB para o cosseno geralmente fica entre 0 e 2. Menor é melhor.
  const relevance = Math.max(0, Math.min(100, Math.round((1 - source.score) * 100)));
  
  return (
    <div className="bg-secondary/40 border border-border/50 rounded-lg p-3 text-sm">
      <div className="flex items-center justify-between mb-2 pb-2 border-b border-border/50">
        <span className="font-semibold text-primary/90 text-xs uppercase tracking-wider">
          Fonte {index + 1} — Página {source.page + 1}
        </span>
        <span 
          className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
            relevance > 70 
              ? "bg-emerald-500/20 text-emerald-400" 
              : relevance > 40 
              ? "bg-amber-500/20 text-amber-400" 
              : "bg-muted text-muted-foreground"
          }`}
          title={`Relevância (score: ${source.score.toFixed(3)})`}
        >
          {relevance}% match
        </span>
      </div>
      <p className="text-muted-foreground line-clamp-4 hover:line-clamp-none transition-all leading-relaxed">
        {source.content}
      </p>
    </div>
  );
}
