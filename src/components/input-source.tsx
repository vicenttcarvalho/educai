"use client"

import { useState } from "react";
import { UploadCloud, Link as LinkIcon } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";

// --- COMPONENTES INTERNOS ---

// Área para arrastar e soltar o arquivo
function FileDropzone({ onFileSelect }: { onFileSelect: (file: File) => void }) {
    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            onFileSelect(file);
        }
    };

    return (
        <div className="flex items-center justify-center w-full">
            <label htmlFor="dropzone-file" className="flex flex-col items-center justify-center w-full h-40 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100">
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                    <UploadCloud className="w-8 h-8 mb-4 text-gray-500" />
                    <p className="mb-2 text-sm text-gray-500">
                        <span className="font-semibold">Clique para fazer upload</span>
                    </p>
                    <p className="text-xs text-gray-500">MP4, MOV, AVI (MAX. 500MB)</p>
                </div>
                <input id="dropzone-file" type="file" className="hidden" onChange={handleFileChange} accept="video/*" />
            </label>
        </div>
    );
}

// --- COMPONENTE PRINCIPAL ---

// 1. ATUALIZE A INTERFACE DE PROPS
interface InputSourceProps {
    isProcessing: boolean;
    onProcessUrl: (url: string) => void;
    onProcessFile: (file: File) => void;
}

export function InputSource({ isProcessing, onProcessUrl, onProcessFile }: InputSourceProps) {
    const [youtubeUrl, setYoutubeUrl] = useState("");


    return (
        <Tabs defaultValue="youtube" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="youtube">
                    <LinkIcon className="w-4 h-4 mr-2" /> Link do YouTube
                </TabsTrigger>
                <TabsTrigger value="upload">
                    <UploadCloud className="w-4 h-4 mr-2" /> Upload de Arquivo
                </TabsTrigger>
            </TabsList>

            {/* Aba para Link do YouTube */}
            <TabsContent value="youtube" className="mt-4 space-y-4">
                <p className="text-sm text-gray-600">Cole a URL de um vídeo público para transcrevê-lo.</p>
                <div className="flex w-full items-center space-x-2">
                    <Input
                        type="url"
                        placeholder="https://www.youtube.com/watch?v=..."
                        value={youtubeUrl}
                        onChange={(e) => setYoutubeUrl(e.target.value)}
                        disabled={isProcessing}
                        className="bg-white"
                    />

                    <Button onClick={() => onProcessUrl(youtubeUrl)} disabled={isProcessing}>
                        {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : "Processar"}
                    </Button>
                </div>
            </TabsContent>

            {/* Aba para Upload de Arquivo */}
            <TabsContent value="upload" className="mt-4">
                <FileDropzone onFileSelect={onProcessFile} />
            </TabsContent>
        </Tabs>
    );
}