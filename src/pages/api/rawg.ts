import type { APIRoute } from "astro";
import { promises as fs } from 'fs';
import path from 'path';


export const POST: APIRoute = async ({request}) => {

    let id: string;
    let topic: string;
    
    
    try {
        const body = await request.json();
        id = body.id;
        topic = body.name;

    } catch (e) {
        return new Response(JSON.stringify({ error: "Invalid JSON format in request body." }), { status: 400, headers: { "Content-Type": "application/json" } });
    }

    if (!id || !topic) {
        return new Response(
            JSON.stringify({ error: "Missing required fields." }),
            { status: 400, headers: { "Content-Type": "application/json" } }
        );
    }

    const filename = `${id}.txt`;
    const CACHE_DIR = path.join(process.cwd(), topic);
    const filePath = path.join(CACHE_DIR, filename);

    try {
        const cachedComment = await fs.readFile(filePath, 'utf-8');
        return new Response(JSON.stringify({ comment: cachedComment }), { status: 200, headers: { "Content-Type": "application/json" } });
    } catch (error) {
        console.log(error)
    }

    try {
        await fs.mkdir(CACHE_DIR, { recursive: true });
    } catch (e) {
        console.error("Error al crear el directorio de caché:", e);
    }

    try {
        /*
        
        if(!generatedText) {
            return new Response(JSON.stringify({ error: "AI did not return any content." }), { status: 500, headers: { "Content-Type": "application/json" } });
        }
        
        await fs.writeFile(filePath, generatedText);
        console.log(`[GUARDADO] Comentario guardado en: ${filePath}`);
        
        return new Response(JSON.stringify({ comment: generatedText }), { status: 200, headers: { "Content-Type": "application/json" } });
        */
    } catch (error) {
      console.error(error);
      return new Response(JSON.stringify({ error: "An error occurred while processing the request." }), { status: 500, headers: { "Content-Type": "application/json" } });
            
    }


    return new Response(JSON.stringify({ message: "RAWG API endpoint placeholder" }), {
        status: 200,
        headers: { "Content-Type": "application/json" }
    });
};
