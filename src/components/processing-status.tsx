"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Loader2 } from "lucide-react"

interface ProcessingStatusProps {
    step: string
}

export function ProcessingStatus({ step }: ProcessingStatusProps) {
    return (
        <Card>
            <CardContent className="pt-6">
                <div className="flex items-center gap-3 mb-4">
                    <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
                    <span className="font-medium">Processando vídeo...</span>
                </div>
                <p className="text-sm text-gray-600 mb-3">{step}</p>
                <Progress value={undefined} className="w-full" />
            </CardContent>
        </Card>
    )
}
