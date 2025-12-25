import { useCallback } from 'react';

export const useTranslateText = () => {
    
    const translateDescription = useCallback(async (text: string, targetLang: string = 'es'): Promise<string> => {
        if (!('Translator' in window)) {
            return text;
        }

        try {
            const sourceLanguage = 'en'; 

            const translator = await (window as any).Translator.create({
                sourceLanguage,
                targetLanguage: targetLang
            });

            const translation = await translator.translate(text);
            
            return translation;

        } catch (error) {
            console.error("Fallo la traducción con window.Translator:", error);
            return text; 
        }
    }, []);

    return { translateDescription };
};