// src/hooks/useRawgData.ts
import { useState, useEffect } from 'react';

// Define las constantes de caché
const CACHE_TTL = 86400000 * 3; // 72 horas

type UseRawgDataResult<T> = {
    data: T | null;
    loading: boolean;
    error: Error | null;
};

// Se puede generalizar a cualquier tipo de dato devuelto por la API: T
export const useRawgData = <T>(
    id: string | null,
    cacheCategory: string,
    cacheTime: number = CACHE_TTL,
    fetchFn: () => Promise<T>
): UseRawgDataResult<T> => {
    
    const [data, setData] = useState<T | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<Error | null>(null);
    
    const cacheKey = `rawgCache_${cacheCategory}`;

    useEffect(() => {
        const fetchData = async () => {
            if (!id) {
                return;
            }

            setLoading(true);
            const now = Date.now();
            let cache: any = {};

            // 1. Lectura del Caché
            const storedCache = localStorage.getItem(cacheKey);
            if (storedCache) {
                cache = JSON.parse(storedCache);
                const cachedItem = cache[id];
                if (cachedItem && (now - cachedItem.timestamp < cacheTime)) {
                    setData(cachedItem.data);
                    setLoading(false);
                    return;
                }
            }

            // 2. Si no hay caché, ejecutar la función que pasamos por parámetro
            try {
                
                const freshData = await fetchFn();

                // 3. Guardar en caché
                cache[id] = { data: freshData, timestamp: now };
                localStorage.setItem(cacheKey, JSON.stringify(cache));

                setData(freshData)
            } catch (e) {
                setError(e as Error);
            } finally {
                setLoading(false);
            }
        }

        fetchData();
        
        // Este hook se re-ejecuta cada vez que el 'id' o 'endpointPath' cambian.
    }, [id, fetchFn, cacheKey, cacheTime]); 

    return { data, loading, error };
};