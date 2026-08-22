import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "TalkDoc - RAG Assistant",
  description: "Converse com seus documentos PDF usando IA",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className="dark" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased`} suppressHydrationWarning>
        <div className="min-h-screen flex flex-col">
          <header className="h-16 border-b border-border/50 glass z-10 sticky top-0 flex items-center px-6">
            <h1 className="text-xl font-semibold text-gradient tracking-tight">TalkDoc</h1>
          </header>
          <main className="flex-1 flex flex-col relative overflow-hidden">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
