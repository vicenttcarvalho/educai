"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

import {
    FileText,
    Brain,
    CheckCircle,
    Copy,
    Download,
    Maximize2,
    Minimize2,
    ExternalLink
} from "lucide-react";

// Define a estrutura das propriedades que o componente recebe
interface ResultDisplayProps {
    results: {
        summary?: string;
        exercises?: string;
        correction?: string;
    };
}

// Objeto de configuração para a UI de cada tipo de resultado
const RESULT_CONFIG = {
    summary: { icon: FileText, title: "Resumo", color: "text-blue-600", badge: "bg-blue-100 text-blue-800" },
    exercises: { icon: Brain, title: "Exercícios", color: "text-green-600", badge: "bg-green-100 text-green-800" },
    correction: { icon: CheckCircle, title: "Correção", color: "text-purple-600", badge: "bg-purple-100 text-purple-800" },
};

export function ResultDisplay({ results }: ResultDisplayProps) {
    // Estado para controlar quais abas estão expandidas individualmente
    const [expandedTabs, setExpandedTabs] = useState<Record<string, boolean>>({});

    // Filtra apenas os resultados que existem e não estão vazios
    const availableResults = Object.entries(results).filter(([_, value]) => value && value.trim() !== "");

    // --- FUNÇÕES DE AÇÃO ---
    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text);
        toast.success("Copiado para a área de transferência!");
    };

    const downloadAsText = (content: string, filename: string) => {
        const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    const toggleExpand = (tabKey: string) => {
        setExpandedTabs(prev => ({ ...prev, [tabKey]: !prev[tabKey] }));
    };

    const openInNewTab = (content: string, title: string) => {
        if (!content || content.trim() === "") {
            toast.error("Nada para abrir", { description: "O conteúdo selecionado está vazio." });
            return;
        }

        // Cria um documento HTML para a nova aba com estilo e formatação
        const htmlContent = `
      <!DOCTYPE html>
      <html lang="pt-BR">
      <head>
        <meta charset="UTF-8">
        <title>${title} - Gerado por EducAI</title>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; line-height: 1.6; padding: 2rem; background-color: #f8f9fa; color: #212529; }
          div { white-space: pre-wrap; word-wrap: break-word; background-color: #fff; padding: 1.5rem; border-radius: 8px; border: 1px solid #dee2e6; font-size: 14px; }
          h1 { color: #343a40; }
        </style>
      </head>
      <body>
        <h1>${title}</h1>
        <div>${content.replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\n/g, '<br />')}</div>
      </body>
      </html>
    `;
        const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const newWindow = window.open(url, "_blank");

        if (!newWindow) {
            toast.error("Popup bloqueado", { description: "Por favor, habilite os pop-ups para este site." });
        }
    };


    // Se não houver resultados válidos, não renderiza nada
    if (availableResults.length === 0) return null;


    // --- RENDERIZAÇÃO DO COMPONENTE ---
    return (
        <Card className="animate-in fade-in-50">
            <CardHeader>
                <CardTitle>Resultados da IA</CardTitle>
                <CardDescription>Resultados gerados com base no conteúdo do vídeo</CardDescription>
            </CardHeader>
            <CardContent>
                <Tabs defaultValue={availableResults[0][0]} className="w-full">
                    <TabsList className="grid w-full" style={{ gridTemplateColumns: `repeat(${availableResults.length}, 1fr)` }}>
                        {availableResults.map(([key]) => {
                            const config = RESULT_CONFIG[key as keyof typeof RESULT_CONFIG];
                            const Icon = config.icon;
                            return (
                                <TabsTrigger key={key} value={key} className="flex items-center gap-2">
                                    <Icon className={`w-4 h-4 ${config.color}`} />
                                    {config.title}
                                </TabsTrigger>
                            );
                        })}
                    </TabsList>

                    {availableResults.map(([key, content]) => {
                        const config = RESULT_CONFIG[key as keyof typeof RESULT_CONFIG];
                        const isExpanded = expandedTabs[key] || false;

                        return (
                            <TabsContent key={key} value={key} className="mt-4 space-y-4">
                                <div className="flex items-center justify-between flex-wrap gap-2">
                                    <Badge className={config.badge}>{config.title} Gerado</Badge>
                                    <div className="flex gap-2 flex-wrap">
                                        <Button variant="outline" size="sm" onClick={() => toggleExpand(key)}>
                                            {isExpanded ? <Minimize2 className="w-4 h-4 mr-1" /> : <Maximize2 className="w-4 h-4 mr-1" />}
                                            {isExpanded ? "Recolher" : "Expandir"}
                                        </Button>
                                        <Button variant="outline" size="sm" onClick={() => copyToClipboard(content!)}>
                                            <Copy className="w-4 h-4 mr-1" />
                                            Copiar
                                        </Button>
                                        <Button variant="outline" size="sm" onClick={() => openInNewTab(content!, config.title)}>
                                            <ExternalLink className="w-4 h-4 mr-1" />
                                            Nova aba em markdown
                                        </Button>
                                        <Button variant="outline" size="sm" onClick={() => downloadAsText(content!, `${key}.txt`)}>
                                            <Download className="w-4 h-4 mr-1" />
                                            Download
                                        </Button>
                                    </div>
                                </div>

                                <div
                                    className={`bg-gray-50 rounded-lg p-4 transition-all duration-300 ${!isExpanded ? 'max-h-80 overflow-y-auto' : 'max-h-none'
                                        }`}
                                >
                                    <div className="prose prose-sm max-w-none prose-headings:font-semibold prose-h1:text-xl prose-h2:text-lg prose-h3:text-base">
                                        <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                            {content}
                                        </ReactMarkdown>
                                    </div>
                                </div>
                            </TabsContent>
                        );
                    })}
                </Tabs>
            </CardContent>
        </Card>
    );
}