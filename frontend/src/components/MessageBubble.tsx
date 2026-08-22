"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";
import { SourceCard } from "./SourceCard";

interface Source {
  page: number;
  content: string;
  score: number;
}

interface MessageBubbleProps {
  role: "user" | "assistant";
  content: string;
  sources?: Source[];
}

export function MessageBubble({ role, content, sources }: MessageBubbleProps) {
  const isUser = role === "user";
  const [showSources, setShowSources] = useState(false);

  return (
    <div className={`flex flex-col ${isUser ? "items-end" : "items-start"} mb-6 w-full group`}>
      <div className="flex items-end gap-2 max-w-[85%]">
        {!isUser && (
          <div className="w-8 h-8 rounded-full bg-primary/20 text-primary flex items-center justify-center shrink-0 mb-1">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456zM16.894 20.567L16.5 21.75l-.394-1.183a2.25 2.25 0 00-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 001.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 001.423 1.423l1.183.394-1.183.394a2.25 2.25 0 00-1.423 1.423z" />
            </svg>
          </div>
        )}
        
        <div 
          className={`relative px-5 py-3.5 rounded-2xl ${
            isUser 
              ? "bg-primary text-primary-foreground rounded-br-sm shadow-[0_4px_14px_rgba(59,130,246,0.2)]" 
              : "glass-panel text-foreground rounded-bl-sm border border-white/5"
          }`}
        >
          <div className="prose prose-invert prose-sm max-w-none leading-relaxed">
            <ReactMarkdown>{content}</ReactMarkdown>
          </div>
        </div>
      </div>
      
      {/* Alternar e exibir fontes */}
      {!isUser && sources && sources.length > 0 && (
        <div className="mt-2 ml-10 w-full max-w-[85%]">
          <button 
            onClick={() => setShowSources(!showSources)}
            className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary transition-colors py-1"
          >
            <svg 
              xmlns="http://www.w3.org/2000/svg" 
              viewBox="0 0 20 20" 
              fill="currentColor" 
              className={`w-3.5 h-3.5 transition-transform duration-200 ${showSources ? "rotate-180" : ""}`}
            >
              <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clipRule="evenodd" />
            </svg>
            {showSources ? "Ocultar fontes" : `${sources.length} fontes consultadas`}
          </button>
          
          <div 
            className={`grid gap-3 mt-3 overflow-hidden transition-all duration-300 ease-in-out ${
              showSources ? "max-h-[1000px] opacity-100" : "max-h-0 opacity-0"
            }`}
          >
            {sources.map((source, index) => (
              <SourceCard key={index} source={source} index={index} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
