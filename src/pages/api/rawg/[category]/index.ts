import type { APIRoute } from "astro";

const RAWG_API_KEY = import.meta.env.RAWG_API_KEY;

// Función auxiliar para obtener fechas (solo necesaria para el topic 'games')
const getDatesForLastDays = (): string => {
    const today = new Date();
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(today.getDate() - 15);
    const formatDate = (date: Date): string => date.toISOString().split('T')[0];
    return `${formatDate(thirtyDaysAgo)},${formatDate(today)}`;
};


// Usamos 'context' para obtener el parámetro dinámico [topic]
export const GET: APIRoute = async (context) => {
    
    if (!RAWG_API_KEY) {
        return new Response(
            JSON.stringify({ error: "RAWG_API_KEY no configurada." }), 
            { status: 500 }
        );
    }
    
    // Obtener el tema (topic) de la URL
    const category = context.params.category;

    console.log(`Recibiendo solicitud para el tema RAWG: /${category}`);

    const BASE_URL = "https://api.rawg.io/api";
    let params = new URLSearchParams({ 
        key: RAWG_API_KEY, 
        page_size: '15',
        page: '1',
        ordering: '-added'
    });
    
    // Lógica de filtrado especial para 'games'
    if (category === 'games') {
        const dates = getDatesForLastDays();
        params.append('dates', dates); 
    }
    
    // Construir la URL de la API de RAWG
    const url = `${BASE_URL}/${category}?${params.toString()}`;

    console.log(`Llamando a la API de RAWG: ${url}`);

    // Ejecutar la solicitud (Lógica de fetch, try/catch)
    try {
        const response = await fetch(url);
        
        if (!response.ok) {
            throw new Error(`Error en la API de RAWG: ${response.statusText}`);
        }

        const data = await response.json();

        // Devolver los resultados. Nota: el formato de 'data' será diferente para cada tema.
        return new Response(JSON.stringify({ results: data.results }), {
            status: 200,
            headers: { "Content-Type": "application/json" }
        });
        
    } catch (error) {
        console.error(`Error al obtener datos de ${category}:`, error);
        return new Response(
            JSON.stringify({ error: `Fallo al obtener los datos de ${category}` }), 
            { status: 500, headers: { "Content-Type": "application/json" } }
        );
    }
};