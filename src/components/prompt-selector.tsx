"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { FileText, Brain, CheckCircle, Loader2 } from "lucide-react";
import { toast } from "sonner";


interface PromptSelectorProps {
    isProcessing: boolean;
    onGenerate: (task: 'summary' | 'exercises' | 'correction', userInput?: string) => void;
}

const PROMPT_UI_CONFIG = {
    summary: { icon: FileText, title: "Gerar Resumo", description: "Crie um resumo dos principais conceitos" },
    exercises: { icon: Brain, title: "Gerar Exercícios", description: "Crie exercícios práticos" },
    correction: { icon: CheckCircle, title: "Corrigir Exercícios", description: "Obtenha correção detalhada" },
};

type PromptType = keyof typeof PROMPT_UI_CONFIG;

export function PromptSelector({ isProcessing, onGenerate }: PromptSelectorProps) {
    // O estado interno é apenas para controlar a UI deste componente.
    const [selectedPrompt, setSelectedPrompt] = useState<PromptType | null>(null);
    const [userInput, setUserInput] = useState("");


    const handleExecute = () => {
        if (!selectedPrompt) return;

        if (selectedPrompt === 'correction' && !userInput.trim()) {
            toast.error("Campo vazio", { description: "Por favor, insira o texto para correção." });
            return;
        }

        onGenerate(selectedPrompt, userInput);
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>Processamento com IA</CardTitle>
                <CardDescription>Selecione uma opção para processar a transcrição</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="grid gap-3">
                    {Object.entries(PROMPT_UI_CONFIG).map(([key, template]) => {
                        const Icon = template.icon;
                        const isSelected = selectedPrompt === key;
                        const currentKey = key as PromptType;

                        return (
                            <div key={key} className="space-y-3">
                                <Button
                                    variant={isSelected ? "default" : "outline"}
                                    className="w-full justify-start h-auto p-4 text-left"
                                    onClick={() => setSelectedPrompt(isSelected ? null : currentKey)}
                                    disabled={isProcessing}
                                >
                                    <Icon className="w-5 h-5 mr-3 flex-shrink-0" />
                                    <div>
                                        <div className="font-medium">{template.title}</div>
                                        <div className="text-sm text-muted-foreground">{template.description}</div>
                                    </div>
                                </Button>

                                {isSelected && (
                                    <div className="ml-4 space-y-3 border-l-2 border-gray-200 pl-4 animate-in fade-in-50">
                                        {key === "correction" && (
                                            <div>
                                                <label className="text-sm font-medium mb-2 block">Cole suas respostas para correção:</label>
                                                <Textarea
                                                    placeholder="Cole aqui o texto..."
                                                    value={userInput}
                                                    onChange={(e) => setUserInput(e.target.value)}
                                                    rows={5}
                                                    disabled={isProcessing}
                                                />
                                            </div>
                                        )}
                                        <Button
                                            onClick={handleExecute}
                                            disabled={isProcessing}
                                            className="w-full"
                                        >
                                            {isProcessing ? (
                                                <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Processando...</>
                                            ) : (
                                                `Executar Ação`
                                            )}
                                        </Button>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </CardContent>
        </Card>
    );
}