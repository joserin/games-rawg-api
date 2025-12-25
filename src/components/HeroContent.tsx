import React, { useEffect, useState } from 'react';

interface MainDisplayProps {
  idGame: string | null;
}

type SimpleName = {
    name: string;
};

type PlatformItem = {
    platform: SimpleName;
};

type GameDetails = {
    id: string;
    name: string;
    description_raw: string;
    background_image_additional?: string; 
    released: string;
    rating: number;
    rating_top: number;
    reviews_text_count: number;
    website: string;
    platforms: PlatformItem[];
    genres: SimpleName[];
    publishers: SimpleName[];
    tags: SimpleName[];
};

type CacheItem = {
    data: GameDetails;
    timestamp: number;
};

type GameCache = {
    [key: string]: CacheItem;
};

const CACHE_KEY = 'rawgGameDetailsCache'; // Llave principal en localStorage
const CACHE_TTL = 86400000 * 3; // (24 * 3) horas en milisegundos
const MODEL_STATUS_KEY = 'translatorModelReady_en_es';

const HeroContent: React.FC<MainDisplayProps> = ({ idGame }) => {

    const [animateKey, setAnimateKey] = useState(0);
    const [isGeneratingCommentary, setIsGeneratingCommentary] = useState(false);
    const [infoGame, setInfoGame] = useState<GameDetails | null>(null);
    const [translationProgress, setTranslationProgress] = useState<number | null>(null); 

    // Estado para saber si el modelo ya fue descargado (persiste)
    const [modelInitialized, setModelInitialized] = useState<boolean>(
        // Leer de localStorage al inicio
        typeof window !== 'undefined' ? localStorage.getItem(MODEL_STATUS_KEY) === 'true' : false
    );

    // Esta función se llama SOLO con el clic del usuario
    const initializeTranslatorModel = async ( sourceLang: string,  targetLang: string, 
        onProgress: (progress: number) => void
    ): Promise<boolean> => {
        
        if (!('Translator' in window)) return false;

        try {
            // 1. Verificar disponibilidad. Si ya está disponible, salimos con éxito.
            const status = await (window as any).Translator.availability({ sourceLanguage: sourceLang, targetLanguage: targetLang });

            if (status === 'available') {
                onProgress(100);
                return true;
            }

            // Si es 'downloadable' o 'downloading', necesitamos el gesto.
            if (status === 'downloadable' || status === 'downloading') {
                onProgress(0);
            }

            // 2. Intentar crear el traductor (esto dispara la descarga si es necesaria)
            const translator = await (window as any).Translator.create({
                sourceLanguage: sourceLang,
                targetLanguage: targetLang,
                monitor(m: any) {
                    m.addEventListener('downloadprogress', (e: any) => {
                        onProgress(Math.floor(e.loaded * 100));
                    });
                }
            });
            
            onProgress(100);
            return true;

        } catch (error) {
            console.error("Fallo al inicializar el modelo:", error);
            onProgress(0);
            return false;
        }
    };

    // ----------------------------------------------------
    // FUNCIÓN LIGADA AL GESTO DEL USUARIO (BOTÓN DE DESCARGA)
    // ----------------------------------------------------
    const handleDownloadModelClick = async () => {
        setTranslationProgress(0);

        const success = await initializeTranslatorModel('en', 'es', (progress) => {
            setTranslationProgress(progress);
        });

        if (success) {
            // Guardamos el estado en localStorage
            localStorage.setItem(MODEL_STATUS_KEY, 'true');
            setModelInitialized(true);
        } else {
            alert("Fallo la descarga del modelo. Asegúrate de usar Google Chrome.");
        }
    };

    // --- INICIO: FUNCIÓN AUXILIAR DE TRADUCCIÓN ---
    const translateDescription = async (text: string, targetLang: string = 'es'): Promise<string> => {
        // 1. Verificación de soporte: IMPRESCINDIBLE
        if (!('Translator' in window)) {
            console.warn('window.Translator no está disponible. Devolviendo texto original.');
            return text;
        }

        try {
            const sourceLanguage = 'en'; 

            // 2. Revisar disponibilidad (opcional, pero buena práctica)
            const status = await (window as any).Translator.availability({
                sourceLanguage,
                targetLanguage: targetLang
            });

            if (status === 'unavailable') {
                console.warn(`Traducción de ${sourceLanguage} a ${targetLang} no disponible en el modelo local.`);
                return text;
            }

            // 3. Crear el traductor y traducir
            const translator = await (window as any).Translator.create({
                sourceLanguage,
                targetLanguage: targetLang
            });

            const translation = await translator.translate(text);
            
            console.log("✅ Descripción traducida localmente.");
            return translation;

        } catch (error) {
            console.error("Fallo la traducción con window.Translator:", error);
            return text; 
        }
    }

    // --- FUNCIÓN CENTRAL DE CACHE Y FETCH ---
    const getGameDetailsCached = async (gameId: string) => {
        const now = Date.now();
        let cache: GameCache = {};

        // 1. Intentar obtener el caché actual del localStorage
        try {
            const storedCache = localStorage.getItem(CACHE_KEY);
            if (storedCache) {
                cache = JSON.parse(storedCache);
            }
        } catch (e) {
            console.error("Error al leer localStorage:", e);
        }

        // 2. Revisar si el juego existe en el caché y si no ha expirado
        const cachedItem = cache[gameId];
        if (cachedItem && (now - cachedItem.timestamp < CACHE_TTL)) {
            console.log(`Cache HIT para ID: ${gameId}. Usando datos locales.`);
            return cachedItem.data;
        }
        
        // 3. Si no hay caché o ha expirado (Cache MISS), hacer FETCH a la API
        console.log(`Cache MISS o Expirado para ID: ${gameId}. Haciendo fetch a la API.`);

        try {
            
            // Usamos tu endpoint simulado para la prueba:
            const response = await fetch(`/api/rawg/id/${gameId}`); 
            
            if (!response.ok) {
                if (cachedItem) {
                    console.warn(`Fetch falló, devolviendo caché expirado como fallback.`);
                    return cachedItem.data;
                }
                throw new Error(`Error al obtener detalles del juego (HTTP ${response.status})`);
            }

            const data = await response.json();


            const originalDescription = data.description_raw;
            const translatedDescription = await translateDescription(originalDescription, 'es');

            data.description_raw = translatedDescription.slice(0, 800);

            // 4. Actualizar el caché con los nuevos datos y el timestamp
            cache[gameId] = {
                data: data,
                timestamp: now
            };
            localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
            
            return data;

        } catch (error) {
            console.error("Fallo durante el FETCH de la API:", error);
            throw error;
        }
    };

    // Initialize fetching
    useEffect( () => {
        
        const fetchGameData = async () => {
            if (!idGame) return;

            try {
                const data = await getGameDetailsCached(idGame);
                setInfoGame(data);

            } catch (error) {
                console.error("No se pudo cargar la información del juego:", error);
        }
        };
        fetchGameData();

    }, [idGame]);

    useEffect(() => {
        if (idGame) {
            setAnimateKey(prev => prev + 1);
        }
    }, [idGame]);

    // Función para obtener texto narrado
    const getNarration = async (pred: any) => {
        try {
        const res = await fetch('/api/narrate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
            marketQuestion: pred.question,
            text: pred.description || `Prediction for ${pred.question}`,
            id: pred.id
            })
        });
    
        if (!res.ok) {
            const errorData = await res.json();
            throw new Error(`Error fetching commentary from API: ${errorData.error}`);
        }
    
        const data = await res.json(); 
        return data.comment;
        
        } catch (error) {
        console.error("Error fetching audio summary", error);
        return null;
        }
    }

    if (!idGame) {
        return (
        <div className="flex-1 flex items-center justify-center bg-linear-to-br from-slate-950 via-slate-900 to-slate-950 text-slate-400">
            <div className="flex flex-col items-center gap-4 animate-pulse">
            <p className="text-lg font-medium">Loading Game Data...</p>
            </div>
        </div>
        );
    }

    return(
        <>
            {/* Hero Content */}
            <section key={animateKey} className="flex-1 flex flex-col">
                <header className="p-1 flex justify-center mb-1">
                    <h1 className="text-6xl font-black text-center leading-tight text-pretty tracking-tight text-white drop-shadow-lg">
                        {infoGame ? infoGame.name : 'Cargando...'}
                    </h1>
                </header>

                {/* Descripción */}
                {infoGame ? (
                    <div className="text-white leading-relaxed text-pretty grid grid-cols-3 gap-2 p-1 border-amber-200 border-2]">
                        <section className="p-2 col-span-2 whitespace-break-spaces max-h-full space-y-2">
                            <div className="bg-linear-to-br from-slate-800/60 to-slate-900/60 backdrop-blur-sm border
                                border-slate-700/50 rounded-xl shadow-xl p-1">
                                    <p className="text-slate-200 leading-relaxed text-base
                                    whitespace-break-spaces font-light">{infoGame.description_raw}</p>
                            </div>
                            
                            {infoGame.background_image_additional && (
                                <div className='rounded-xl overflow-hidden shadow-2xl border border-slate-700/50 
                                    transition-shadow duration-300'>
                                    <img src={infoGame.background_image_additional} alt={infoGame.name} 
                                    className="w-full h-auto object-cover"/>
                                </div>
                                
                            )}
                        </section>
                        <section className="flex flex-col gap-4">
                            <h3 className='text-xl md:text-2xl font-black text-white uppercase tracking-widest'>Detalles</h3>
                            <div className='flex flex-col space-y-3'>
                                <article className='bg-linear-to-br from-slate-800/70 to-slate-900/70 backdrop-blur-sm 
                                    border border-slate-700/60 rounded-lg p-2 shadow-lg flex justify-between items-center'>
                                    <h4 className='font-bold text-slate-400 text-xs uppercase tracking-widest'>Fecha</h4>
                                    <p>{infoGame.released}</p>
                                </article>
                                <article className='bg-linear-to-br from-slate-800/70 to-slate-900/70 backdrop-blur-sm 
                                    border border-slate-700/60 rounded-lg p-2 shadow-lg'>
                                    <h4 className='font-bold text-slate-400 text-xs uppercase tracking-widest'>Plataformas</h4>
                                    <p>{infoGame.platforms?.map((plat: any) => plat.platform.name).join(', ')}</p>
                                </article>
                                <article className='bg-linear-to-br from-slate-800/70 to-slate-900/70 backdrop-blur-sm border
                                     border-slate-700/60 rounded-lg p-2 shadow-lg'>
                                    <h4 className='font-bold text-slate-400 text-xs uppercase tracking-widest'>Generos</h4>
                                    <p>{infoGame.genres?.map((gen: any) => gen.name).join(', ')}</p>
                                </article>
                                <article className='bg-linear-to-br from-slate-800/70 to-slate-900/70 backdrop-blur-sm border
                                 border-slate-700/60 rounded-lg p-2 shadow-lg flex justify-between items-center'>
                                    <h4 className='font-bold text-slate-400 text-xs uppercase tracking-widest'>Clasificacion</h4>
                                    <p>{infoGame.rating} / {infoGame.rating_top}</p>
                                </article>
                                <article className='bg-linear-to-br from-slate-800/70 to-slate-900/70 backdrop-blur-sm border
                                 border-slate-700/60 rounded-lg p-2 shadow-lg flex justify-between items-center'>
                                    <h4 className='font-bold text-slate-400 text-xs uppercase tracking-widest'>Reseñas</h4>
                                    <p>{infoGame.reviews_text_count}</p>
                                </article>
                                <article className='bg-linear-to-br from-slate-800/70 to-slate-900/70 backdrop-blur-sm border
                                 border-slate-700/60 rounded-lg p-2 shadow-lg'>
                                    <h4 className='font-bold text-slate-400 text-xs uppercase tracking-widest'>Editores</h4>
                                    <p>{infoGame.publishers?.map((gen: any) => gen.name).join(', ')}</p>
                                </article>
                                <article className='bg-linear-to-br from-slate-800/70 to-slate-900/70 backdrop-blur-sm border
                                     border-slate-700/60 rounded-lg p-2 shadow-lg flex justify-between items-center'>
                                    <h4 className='font-bold text-slate-400 text-xs uppercase tracking-widest'>sitio web</h4>
                                    <p>{infoGame.website}</p>
                                </article>
                                <article className='bg-linear-to-br from-slate-800/70 to-slate-900/70 backdrop-blur-sm border
                                 border-slate-700/60 rounded-lg p-2 shadow-lg'>
                                    <h4 className='font-bold text-slate-400 text-xs uppercase tracking-widest'>Etiquetas</h4>
                                    <p>{infoGame.tags?.map((tag: any) => tag.name).join(', ')}</p>
                                </article>
                            </div>
                            {/* BOTÓN DE ACTIVACIÓN/DESCARGA */}
                            {!modelInitialized && (
                                <div className="right-0 flex justify-end">
                                    <button 
                                        onClick={handleDownloadModelClick}
                                        className="bg-slate-800 text-white font-bold py-2 px-4 rounded-lg 
                                                transition duration-200 disabled:opacity-50 w-full"
                                        disabled={translationProgress !== null}
                                    >
                                        {translationProgress !== null ? `Modelo: ${translationProgress}%` : 'Traducción'}
                                    </button>
                                </div>
                            )}
                        </section>
                    </div>
                ) : (
                    <span>'Cargando...'</span>
                )}
            </section>
        </>
    )
};

export default HeroContent;