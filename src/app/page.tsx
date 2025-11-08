"use client";

import { useState, useRef, useEffect } from "react";
import axios from "axios";
import { toast } from "sonner";

// Componentes filhos
import { InputSource } from "@/components/input-source";
import { PromptSelector } from "@/components/prompt-selector";
import { ResultDisplay } from "@/components/result-display";
import { ProcessingStatus } from "@/components/processing-status";

// Componentes da UI
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText } from "lucide-react";

// URL do servidor backend Flask
const API_URL = "http://127.0.0.1:5000";

// Defina a interface para o payload da requisição
interface GeneratePayload {
  task: 'summary' | 'exercises' | 'correction';
  transcription: string;
  userInput?: string;
  model: string;
}

export default function Home() {
  // --- ESTADO CENTRALIZADO ---
  const [transcription, setTranscription] = useState<string>("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStep, setProcessingStep] = useState("");
  const [results, setResults] = useState<{
    summary?: string;
    exercises?: string;
    correction?: string;
  }>({});

  const [selectedModel, setSelectedModel] = useState<string>("gemini");

  const resultsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isProcessing && resultsRef.current) {
      resultsRef.current.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  }, [results, isProcessing]); // <-- Dispara quando 'results' OU 'isProcessing' mudam

  // --- FUNÇÕES DE LÓGICA E API ---
  const startProcessing = (stepMessage: string) => {
    setIsProcessing(true);
    setProcessingStep(stepMessage);
  };

  const finishProcessing = () => {
    setIsProcessing(false);
    setProcessingStep("");
  };

  const handleProcessUrl = async (url: string) => {
    if (!url || !url.includes("youtube.com")) {
      toast.error("URL Inválida", { description: "Por favor, insira um link válido do YouTube." });
      return;
    }
    setResults({});
    setTranscription("");
    startProcessing("Baixando e transcrevendo via URL... Isso pode levar um minuto.");
    try {
      const response = await axios.post(`${API_URL}/api/process-video`, { url });
      setTranscription(response.data.transcription);
      toast.success("Transcrição da URL concluída!");
    } catch (error) {
      console.error("Erro ao processar URL:", error);
      toast.error("Falha na Comunicação", { description: "Não foi possível processar a URL." });
    } finally {
      finishProcessing();
    }
  };

  const handleProcessFile = async (file: File) => {
    setResults({});
    setTranscription("");
    startProcessing("Fazendo upload e transcrevendo o arquivo...");
    try {
      const formData = new FormData();
      formData.append("video", file);
      const response = await axios.post(`${API_URL}/api/upload-video`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setTranscription(response.data.transcription);
      toast.success("Transcrição do arquivo concluída!");
    } catch (error) {
      console.error("Erro ao processar arquivo:", error);
      toast.error("Erro no Upload", { description: "Verifique se o endpoint '/api/upload-video' está funcionando no backend." });
    } finally {
      finishProcessing();
    }
  };

  const handleGenerateContent = async (
    task: 'summary' | 'exercises' | 'correction',
    userInput?: string
  ) => {
    if (!transcription) {
      toast.warning("Ação inválida", { description: "É preciso ter uma transcrição primeiro." });
      return;
    }
    const taskName = { summary: "resumo", exercises: "exercícios", correction: "correção" }[task];
    startProcessing(`Gerando ${taskName} com a IA...`);
    try {
      // Cria o payload tipado
      const payload: GeneratePayload = {
        task,
        transcription,
        userInput,
        model: selectedModel,
      };
      const response = await axios.post(`${API_URL}/api/generate`, payload);
      setResults(prev => ({ ...prev, [task]: response.data.result }));
      toast.success(`${taskName.charAt(0).toUpperCase() + taskName.slice(1)} gerado com sucesso!`);

    } catch (error) {
      console.error("Erro ao gerar conteúdo:", error);
      toast.error("Falha na IA", { description: "Não foi possível gerar o conteúdo." });
    } finally {
      finishProcessing();
    }
  };

  // --- RENDERIZAÇÃO DO COMPONENTE ---
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-4xl mx-auto space-y-8">

        {/* Header */}
        <header className="w-full bg-blue-600 p-6 text-white shadow-md relative overflow-hidden">
          <div className="max-w-4xl mx-auto flex justify-between items-center">

            <div className="space-y-1 z-10">
              <img
                src="educai-logo.png"
                alt="Logo EducAi"
                className="h-12 md:h-14"
              />

              {/* Slogan */}
              <p className="text-lg text-blue-100">
                IA para criar conteúdo educacional <br /> a partir de vídeos de programação
              </p>
            </div>

            <div className="absolute top-1 right-0 -mt-0 -mr-1 opacity-100 z-0 pointer-events-none">
              <img
                src="ai-generative.png"
                alt="AI generative image"
                className="w-38 h-38"
              />
            </div>
          </div>
        </header>

        {/* Bloco 1: Entrada de Dados e Seletor de IA */}
        <div className="space-y-6">
          <InputSource
            onProcessUrl={handleProcessUrl}
            onProcessFile={handleProcessFile}
            isProcessing={isProcessing}
          />
          {isProcessing && <ProcessingStatus step={processingStep} />}
          {transcription && !isProcessing && (
            <Card className="animate-in fade-in-50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><FileText /> Transcrição</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="max-h-40 overflow-y-auto bg-gray-50 p-3 rounded-md text-sm">{transcription}</div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Bloco 2: Ações da IA (só aparece se houver transcrição) */}
        {
          transcription && (
            <PromptSelector onGenerate={handleGenerateContent} isProcessing={isProcessing} />
          )
        }

        {/* Bloco 3: Resultados (só aparece se houver resultados) */}
        {
          Object.values(results).some(value => value) && (
            <div ref={resultsRef}>
              <ResultDisplay results={results} />
            </div>
          )
        }

      </div >
    </div >
  );
}