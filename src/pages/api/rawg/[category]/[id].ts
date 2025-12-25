import type { APIRoute } from "astro";

const RAWG_API_KEY = import.meta.env.RAWG_API_KEY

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
    platforms: any[];
    genres: any[];
    publishers: any[];
    tags: any[];
};

export const GET: APIRoute = async (context) => {

    if (!RAWG_API_KEY) {
        return new Response(
            JSON.stringify({ error: "RAWG_API_KEY no configurada en el archivo .env" }), 
            { status: 500 }
        );
    }

    // Obtener info de la URL
    const { category, id } = context.params;

    const url = `https://api.rawg.io/api/${category}/${id}?key=${RAWG_API_KEY}`;

    console.log(`Llamando a la API de RAWG: ${url}`);

    // Lógica para interactuar con la API de RAWG
    try {
       
        const response = await fetch(url);
        
        if (!response.ok) {
            throw new Error(`Error en la API de RAWG: ${response.statusText}`);
        }

        const data = await response.json();

        // Devolver los resultados. Nota: el formato de 'data' será diferente para cada tema.
        return new Response(JSON.stringify(data), {
            status: 200,
            headers: { "Content-Type": "application/json" }
        });

    } catch (error) {
        console.error(`Error al obtener datos de ${category}/${id}:`, error);
        return new Response(
            JSON.stringify({ error: `Fallo al obtener los datos de ${id}` }), 
            { status: 500, headers: { "Content-Type": "application/json" } }
        );
    }
};
