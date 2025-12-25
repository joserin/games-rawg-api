// src/hooks/useTranslatorInit.ts
import { useState } from 'react';

const MODEL_STATUS_KEY = 'translatorModelReady_en_es';

export const useTranslatorInit = () => {
    
    // Estado persistente: leer de localStorage
    const [modelInitialized, setModelInitialized] = useState<boolean>(
        typeof window !== 'undefined' ? localStorage.getItem(MODEL_STATUS_KEY) === 'true' : false
    );
    const [translationProgress, setTranslationProgress] = useState<number | null>(null);
    
    // La función principal de inicialización que requiere el gesto del usuario
    const initializeTranslatorModel = async (
        sourceLang: string, 
        targetLang: string
    ): Promise<boolean> => {
        
        if (!('Translator' in window)) return false;

        try {
            setTranslationProgress(0);

            // 1. Crear el traductor, que dispara la descarga si es necesaria.
            const translator = await (window as any).Translator.create({
                sourceLanguage: sourceLang,
                targetLanguage: targetLang,
                monitor(m: any) {
                    m.addEventListener('downloadprogress', (e: any) => {
                        setTranslationProgress(Math.floor(e.loaded * 100));
                    });
                }
            });
            
            setTranslationProgress(100);
            
            // 2. Guardar el estado de éxito
            localStorage.setItem(MODEL_STATUS_KEY, 'true');
            setModelInitialized(true);
            
            return true;

        } catch (error) {
            console.error("Fallo al inicializar/descargar el modelo:", error);
            setTranslationProgress(null);
            return false;
        }
    };

    return { 
        modelInitialized, 
        translationProgress, 
        initializeTranslatorModel 
    };
};