import React, { useCallback } from 'react';
import { useRawgData } from '../hooks/useRawgData';

export interface MainDisplayProps {
  data: any;
}

const ContentPublishers: React.FC<MainDisplayProps> = ({ data }) => {

  // 1. Definimos la función de obtención de datos específica para géneros
  const fetchGenreDetails = useCallback(async () => {
    const response = await fetch(`/api/rawg/publishers/${data.id}`);
    
    if (!response.ok) throw new Error('Error al obtener descripción del género');
    
    const rawData = await response.json();
    return rawData.description || 'Sin descripción disponible.';
  }, [data.id]);
  
  const cacheTime = 86400000 * 15; // dias duracion cache
  // 2. Usamos el hook pasando la función fetchGenreDetails
  const { data: description, loading } = useRawgData<string>(
    data.id?.toString() || null, 
    'publishers_descriptions',
    cacheTime,
    fetchGenreDetails
  );
  
  const decodeHTML = (html: string) => {
    const txt = document.createElement("textarea");
    txt.innerHTML = html;
    return txt.value;
  };

    return (
      <div className="w-full">

        {/* Background Image with Overlay */}
        <section className="absolute overflow-hidden bg-black inset-0 z-0">
          {data.image_background && (
            <img  src={data.image_background} alt={data.name} className="w-full h-full object-cover opacity-70
            scale-110 transition-transform duration-[60s] ease-linear"
            />
          )}
          <div className="absolute inset-0 bg-linear-to-t from-slate-950 via-slate-950/80 to-slate-900/50" />
        </section>

        {/* Content Section */}
        <main className="relative z-10 flex-1 flex flex-col items-center px-6 pt-20">
          
          {/* Header & Meta */}
          <header className="max-w-4xl text-center mb-12 flex flex-col justify-between gap-10 items-center">
            <h1 className="text-7xl font-black text-white drop-shadow-2xl tracking-tighter">
              {data.name}
            </h1>
            
            {/* Badge de cantidad de juegos */}
            <span className=" px-6 py-2 rounded-full bg-blue-300/10 border
            border-white/20 text-blue-500 text-sm font-bold uppercase tracking-widest w-fit">
              {data.games_count} Juegos Disponibles
            </span>

            {/* Descripción con límite de lectura*/}
            {description && (
              <p className="text-lg leading-relaxed max-w-2xl mx-auto bg-white/40 rounded-xl overflow-hidden text-pretty p-2">
                {decodeHTML(description.slice(0, 300)).replace(/<[^>]*>?/gm, '')}
              </p>
            )}
          </header>

          {/* Grid de Juegos */}
          <section className="w-full max-w-7xl">
            <h2 className="text-2xl font-bold text-white mb-8 border-l-4 border-blue-600 pl-4">
              Títulos Populares
            </h2>
            
            <div className="grid grid-cols-3 gap-6">
              {data.games?.map((game: any) => (
                <div key={game.id} className="group bg-blue-300/10 rounded-xl overflow-hidden hover:bg-white/10 transition-all border border-white/10 hover:border-blue-500/50">
                  {/* Aquí iría la lógica de cada card de juego */}
                  <div className="p-4">
                    <h3 className="text-white text-lg font-bold truncate">{game.name}</h3>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </main>

      </div>
    )
}

export default ContentPublishers;