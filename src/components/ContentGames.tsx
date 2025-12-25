import React, { useEffect, useState, useMemo } from 'react';
import { useRawgData } from '../hooks/useRawgData'
import { useTranslatorInit } from '../hooks/useTranslatorInit';
import { useTranslateText } from '../hooks/useTranslateText';

export interface MainDisplayProps {
  data: GameDetails | null;
}

type SimpleName = {
    name: string;
};

type PlatformItem = {
    platform: SimpleName;
};

interface GameDetails {
    id: string;
    name: string;
    description_raw: string;
    background_image: string;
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

}

interface InformationCreatText{
    title: string;
    description: string;
    id: string;
}

const ContentGames: React.FC<MainDisplayProps> = ({ data }) => {

    const idGame = data?.id || null;

    const { modelInitialized, translationProgress, initializeTranslatorModel } = useTranslatorInit();
    const { translateDescription } = useTranslateText();
    const [isGeneratingCommentary, setIsGeneratingCommentary] = useState(false);

    const processGameData = useMemo(() => async (rawData: any) => {
        
        const originalDescription = rawData.description_raw;
        let translatedDescription = originalDescription;

        if (modelInitialized) {
            translatedDescription = await translateDescription(originalDescription, 'es');
        }

        rawData.description_raw = translatedDescription;
        return rawData;
    }, [translateDescription, modelInitialized]);

    // 1. Memorizamos la función de fetch para que no cause bucles infinitos
    const fetchGameDetails = React.useCallback(async () => {
        const res = await fetch(`/api/rawg/games/${idGame}`);
        if (!res.ok) throw new Error("Error en fetch");
        const rawData = await res.json();
        
        return await processGameData(rawData);
    }, [idGame, processGameData]);

    const cacheTime = 86400000 * 6; // dias duracion cache
    const { data: infoGame, loading } = useRawgData<GameDetails>(
        idGame, 
        'games',
        cacheTime,
        fetchGameDetails
    );

    const handleDownloadModelClick = async () => {
        const success = await initializeTranslatorModel('en', 'es');
        if (!success) {
            alert("Fallo la descarga del modelo. Asegúrate de usar Google Chrome.");
        }
    };
    
    // Función para obtener texto narrado
    const getNarration = async (dataCreate: InformationCreatText) => {

        const prompt = `
            Actúa como un presentador de noticias de videojuegos extremadamente cínico, ácido y con un humor negro punzante. 
            Tu estilo es el de un "Breaking News" de última hora, pero odias la industria y te burlas de los gamers.
        
            Datos del juego:
            - Título: "${dataCreate.title}"
            - Contexto/Noticia: "${dataCreate.description || 'No hay descripción disponible, usa tu conocimiento general sobre este juego'}"
        
            Instrucciones:
            1. Genera un comentario corto para un clip de máximo 30 segundos (aprox. 60-80 palabras).
            2. Sé mordaz: búrlate de los bugs, de las microtransacciones, de los retrasos, de los fans tóxicos o del destino inevitable de este juego.
            3. Si la descripción proporcionada es pobre, improvisa basándote en la reputación real del juego.
            4. El tono debe ser de noticiero sensacionalista y decadente.
            5. Responde ÚNICAMENTE con el texto del comentario.
            6. Idioma: Español (con un toque sarcástico).
        `;

        try {
            const res = await fetch('/api/narrate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    title: dataCreate.title,
                    prompt:  prompt,
                    id: dataCreate.id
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

    useEffect(() => {
        const generateAutoCommentary = async () => {
            if (infoGame && !isGeneratingCommentary) {
                setIsGeneratingCommentary(true);
                
                console.log(`Generando narración automática para: ${infoGame.name}`);
                
                const dataInfo = {
                    title: infoGame.name,
                    description: infoGame.description_raw.slice(0, 2000),
                    id: infoGame.id
                };

                await getNarration(dataInfo);
                
                setIsGeneratingCommentary(false);
            }
        };

        generateAutoCommentary();
    }, [infoGame?.id, loading]);

    if (loading || !infoGame) {
        return (
            <div className="flex-1 flex items-center justify-center bg-linear-to-br from-slate-950 via-slate-900 to-slate-950 text-slate-400 h-full">
                <div className="flex flex-col items-center gap-4 animate-pulse">
                    <p className="text-lg font-medium">Loading Game Data...</p>
                </div>
            </div>
        );
    }

    return (
      <div className="w-full bg-linear-to-br from-slate-50 to-slate-300">
        {/* Background Image with Overlay */}
        <section className="absolute overflow-hidden bg-black inset-0 z-0">

            {data?.background_image && (
              <img  src={data?.background_image} alt={data.name} className="w-full h-full object-cover opacity-70
              scale-110 transition-transform duration-[60s] ease-linear"
              />
            )}
            <div className="absolute inset-0 bg-linear-to-t from-slate-950 via-slate-950/80 to-slate-900/50" />
        </section>

        {/* Hero Content */}
        <section className="flex-1 flex flex-col">
            <header className="p-1 flex justify-center mb-1">
              <h1 className="text-6xl font-black text-center leading-tight text-pretty tracking-tight text-white drop-shadow-lg">
                {infoGame ? infoGame.name : 'Cargando...'}
              </h1>
            </header>

            {/* Descripción */}
            {infoGame ? (
                <div className="text-white leading-relaxed text-pretty grid grid-cols-3 gap-2 p-1 z-10 h-full">
                    <section className="col-span-2 whitespace-break-spaces max-h-full space-y-2 flex flex-col justify-between">
                        <div style={cardShord} className="p-3 h-[300px] overflow-y-auto no-scrollbar">
                            <p className="text-slate-200 leading-relaxed text-base font-light whitespace-pre-line">
                                {infoGame.description_raw.length > 0 ? 
                                    infoGame.description_raw.replace(/\n\s*\n/g, '\n').trim()
                                : 'Sin descripcion.'}
                            </p>
                        </div>
                        <picture>
                            <div className='rounded-xl overflow-hidden shadow-2xl border border-slate-700/50 
                                transition-shadow duration-300 max-w-[80%]'>
                                {infoGame.background_image_additional ? (
                                    <img src={infoGame.background_image_additional} alt={infoGame.name} 
                                    className="w-full h-auto object-cover"/>
                                ) : (
                                    <img src={data?.background_image} alt={infoGame.name} 
                                    className="w-full h-auto object-cover"/>
                                )}
                            </div>
                        </picture>
                    </section>
                    <section className="flex flex-col gap-4">
                        <div className='flex gap-3 justify-between'>
                            <h3 className='text-xl md:text-2xl font-black text-white uppercase tracking-widest'>Detalles</h3>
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
                        </div>
                        <div className='flex flex-col space-y-3'>
                            <article style={cardShord}>
                                <h4 className='font-bold text-slate-400 text-xs uppercase tracking-widest'>Fecha</h4>
                                <p>{infoGame.released}</p>
                            </article>
                            <article style={cardShord}>
                                <h4 className='font-bold text-slate-400 text-xs uppercase tracking-widest'>Clasificacion</h4>
                                <p>{infoGame.rating} / {infoGame.rating_top}</p>
                            </article>
                            <article style={cardShord}>
                                <h4 className='font-bold text-slate-400 text-xs uppercase tracking-widest'>Reseñas</h4>
                                <p>{infoGame.reviews_text_count}</p>
                            </article>
                            {infoGame.website !== '' && (
                                <article style={cardShord}>
                                    <h4 className='font-bold text-slate-400 text-xs uppercase tracking-widest'>sitio web</h4>
                                    <p>{infoGame.website}</p>
                                </article>
                            )}
                            {infoGame.genres?.length > 0 && (
                                <article style={cardLarge} className='flex-col'>
                                    <h4 className='font-bold text-slate-400 text-xs uppercase tracking-widest'>Generos</h4>
                                    <p>{infoGame.genres?.map((gen: any) => gen.name).join(', ')}</p>
                                </article>
                            )}    
                            {infoGame.platforms?.length > 0 && (
                                <article style={cardLarge} className='flex-col'>
                                    <h4 className='font-bold text-slate-400 text-xs uppercase tracking-widest'>Plataformas</h4>
                                    <p>{infoGame.platforms?.slice(0, 5).map((plat: any) => plat.platform.name).join(', ')}</p>
                                </article>
                            )}    
                            {infoGame.publishers?.length > 0 && (
                                <article style={cardLarge} className='flex-col'>
                                    <h4 className='font-bold text-slate-400 text-xs uppercase tracking-widest'>Editores</h4>
                                    <p>{infoGame.publishers?.slice(0, 5).map((gen: any) => gen.name).join(', ')}</p>
                                </article>
                            )}
                            {infoGame.tags?.length > 0 && (
                                <article style={cardLarge} className='flex-col'>
                                    <h4 className='font-bold text-slate-400 text-xs uppercase tracking-widest'>Etiquetas</h4>
                                    <p>{infoGame.tags?.slice(0, 10).map((tag: any) => tag.name).join(', ')}</p>
                                </article>
                            )}
                        </div>
                    </section>
                </div>
            ) : (
                <span>'Cargando...'</span>
            )}
        </section>
      </div>
    )
}

export default ContentGames;

//

const cardShord = {
    background: 'linear-gradient(to bottom right, rgba(30, 41, 59, 0.7), rgba(15, 23, 42, 0.7))',
    backdropFilter: 'blur(4px)',
    WebkitBackdropFilter: 'blur(4px)', // Para compatibilidad con Safari
    border: '1px solid rgba(51, 65, 85, 0.6)',
    borderRadius: '0.5rem',
    padding: '0.5rem',
    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
    display: 'flex',
    justifyContent: 'space-between',
};
const cardLarge = {
    background: 'linear-gradient(to bottom right, rgba(30, 41, 59, 0.7), rgba(15, 23, 42, 0.7))',
    backdropFilter: 'blur(4px)',
    WebkitBackdropFilter: 'blur(4px)',
    border: '1px solid rgba(51, 65, 85, 0.6)',
    borderRadius: '0.5rem',
    padding: '0.5rem',
    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
    display: 'flex',
    justifyContent: 'space-between'
};