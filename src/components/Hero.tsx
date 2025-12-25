import React, { useEffect, useState } from 'react';
import ContentGames from './ContentGames';
import ContentStores from './ContentStores';
import ContentTags from './ContentTags';
import ContentPublishers from './ContentPublishers';
import ContentGenres from './ContentGenres';
import ContentPlatforms from './ContentPlatforms';

export interface MainDisplayProps {
  rotateNews: any;
  topic: string;
}

interface Games {
    background_image?: string;
    name?: string;
    id?: string;
}

const ROTATION_INTERVAL = 60; // 1 minute

const ContentMap = {
    'games': ContentGames,
    'genres': ContentGenres,
    'platforms': ContentPlatforms,
    'publishers': ContentPublishers,
    'stores': ContentStores,
    'tags': ContentTags,
};


const Hero: React.FC<MainDisplayProps> = ({rotateNews, topic}) => {

    const [timeUntilNext, setTimeUntilNext] = useState(ROTATION_INTERVAL);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [listGames, setListGames] = useState([]);
    const [item, setItem] = useState<any>();
    
    // Manejar la Selección del Juego Actual
    useEffect(() => {
        
        const loadGames = async () => {
            try {
                setListGames(rotateNews);
            } catch (error) {
                console.error("Fallo al cargar la lista de juegos:", error);
                setListGames([]);
            }
        };
        loadGames();

    },[]);

    // Handle Rotation of Featured Content
    useEffect(() => {
        setTimeUntilNext(ROTATION_INTERVAL);

        const timerInterval = setInterval(() => {
            setTimeUntilNext((prev) => {
                if (prev <= 1) {
                    setCurrentIndex((current) => 
                        listGames.length > 0 ? (current + 1) % listGames.length : 0
                    );
                    return ROTATION_INTERVAL;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timerInterval);
    }, [listGames.length]);

    // --- useEffect 3: Actualizar los detalles del juego actual ---
    useEffect(() => {
        if (listGames.length > 0) {
            
            const gameToShow = listGames[currentIndex];
            console.log(gameToShow);
            setItem(gameToShow);
        } else {
            setItem(null);
        }
    }, [currentIndex, listGames]);

    // --- COMRPOBACIÓN DE CARGA ---
    if (!item) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-slate-950 text-slate-500">
                Cargando datos del juego...
            </div>
        );
    }

    const isValidTopic = (topic: string): topic is keyof typeof ContentMap => {
        return topic in ContentMap;
    };

    let CurrentContentComponent: any;

    if (isValidTopic(topic)) {
        CurrentContentComponent = ContentMap[topic];
    } else {
        CurrentContentComponent = ContentGames;
    }

    //const CurrentContentComponent = ContentMap[topic] || ContentGames;

    return (
        <div className="relative w-full h-full p-1 flex flex-col gap-2 ">
            {/* Hero Content */}
            <div className='flex-1 min-h-0 overflow-y-auto'>
                <CurrentContentComponent data={item || null}/>
            </div>
            
            {/* Timer Bar */}
            <div className="flex items-center px-10 text-slate-500 z-10 shrink-0">
                <div className="flex-1 h-3 bg-slate-800 rounded-full overflow-hidden">
                    <div 
                        className="h-full bg-blue-500 transition-all duration-1000 ease-linear"
                        style={{ width: `${(timeUntilNext / 60) * 100}%` }}
                    />
                </div>
                <span className="text-xs font-mono w-12 text-right">{timeUntilNext}s</span>
                <div className="flex items-center text-xs gap-1">
                </div>
            </div>
        </div>
    );
};

export default Hero;