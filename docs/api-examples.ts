// api-examples.ts
// Ejemplos de cómo consumir las diferentes APIs utilizadas en el proyecto

import axios from 'axios';

// =============================================
// EJEMPLO 1: DolarAPI.com
// =============================================

/**
 * Obtiene la cotización del dólar oficial
 */
export async function getDolarOficial() {
  try {
    const response = await axios.get('https://dolarapi.com/v1/dolares/oficial');
    
    console.log('Dólar Oficial:');
    console.log(`Compra: $${response.data.compra}`);
    console.log(`Venta: $${response.data.venta}`);
    console.log(`Actualización: ${response.data.fechaActualizacion}`);
    
    return response.data;
  } catch (error) {
    console.error('Error al obtener dólar oficial:', error);
    throw error;
  }
}

/**
 * Obtiene la cotización del dólar blue
 */
export async function getDolarBlue() {
  try {
    const response = await axios.get('https://dolarapi.com/v1/dolares/blue');
    
    console.log('Dólar Blue:');
    console.log(`Compra: $${response.data.compra}`);
    console.log(`Venta: $${response.data.venta}`);
    
    return response.data;
  } catch (error) {
    console.error('Error al obtener dólar blue:', error);
    throw error;
  }
}

/**
 * Obtiene todas las cotizaciones disponibles
 */
export async function getAllDolares() {
  try {
    const response = await axios.get('https://dolarapi.com/v1/dolares');
    
    console.log('Todas las cotizaciones:');
    response.data.forEach((dolar: any) => {
      console.log(`${dolar.nombre}: $${dolar.venta}`);
    });
    
    return response.data;
  } catch (error) {
    console.error('Error al obtener cotizaciones:', error);
    throw error;
  }
}

// =============================================
// EJEMPLO 2: CoinGecko API
// =============================================

/**
 * Obtiene el precio actual de Bitcoin
 */
export async function getBitcoinPrice() {
  try {
    const response = await axios.get(
      'https://api.coingecko.com/api/v3/simple/price',
      {
        params: {
          ids: 'bitcoin',
          vs_currencies: 'usd',
          include_24hr_change: 'true'
        }
      }
    );
    
    console.log('Bitcoin:');
    console.log(`Precio: $${response.data.bitcoin.usd}`);
    console.log(`Cambio 24h: ${response.data.bitcoin.usd_24h_change}%`);
    
    return response.data.bitcoin;
  } catch (error) {
    console.error('Error al obtener precio de Bitcoin:', error);
    throw error;
  }
}

/**
 * Obtiene datos completos de una criptomoneda
 */
export async function getCryptoDetails(coinId: string) {
  try {
    const response = await axios.get(
      `https://api.coingecko.com/api/v3/coins/markets`,
      {
        params: {
          vs_currency: 'usd',
          ids: coinId,
          order: 'market_cap_desc',
          sparkline: false,
          price_change_percentage: '24h'
        }
      }
    );
    
    const coin = response.data[0];
    
    console.log(`${coin.name} (${coin.symbol.toUpperCase()}):`);
    console.log(`Precio: $${coin.current_price}`);
    console.log(`Market Cap: $${coin.market_cap.toLocaleString()}`);
    console.log(`Volumen 24h: $${coin.total_volume.toLocaleString()}`);
    console.log(`Cambio 24h: ${coin.price_change_percentage_24h}%`);
    
    return coin;
  } catch (error) {
    console.error('Error al obtener detalles de cripto:', error);
    throw error;
  }
}

/**
 * Obtiene datos históricos de precio
 */
export async function getCryptoHistory(coinId: string, days: number = 7) {
  try {
    const response = await axios.get(
      `https://api.coingecko.com/api/v3/coins/${coinId}/market_chart`,
      {
        params: {
          vs_currency: 'usd',
          days: days
        }
      }
    );
    
    console.log(`Historial de ${coinId} (últimos ${days} días):`);
    console.log(`Puntos de datos: ${response.data.prices.length}`);
    
    return response.data;
  } catch (error) {
    console.error('Error al obtener historial:', error);
    throw error;
  }
}

// =============================================
// EJEMPLO 3: API del BCRA (Estadísticas)
// =============================================

/**
 * Obtiene el tipo de cambio oficial del BCRA
 * Nota: Requiere token de autenticación (gratis en http://estadisticasbcra.com/api/registracion)
 */
export async function getBCRADolarOficial(token: string) {
  try {
    const response = await axios.get(
      'https://api.estadisticasbcra.com/usd_of',
      {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      }
    );
    
    console.log('Dólar Oficial BCRA:');
    console.log(response.data);
    
    return response.data;
  } catch (error) {
    console.error('Error al obtener datos del BCRA:', error);
    throw error;
  }
}

/**
 * Obtiene las reservas internacionales
 */
export async function getBCRAReservas(token: string) {
  try {
    const response = await axios.get(
      'https://api.estadisticasbcra.com/reservas',
      {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      }
    );
    
    console.log('Reservas Internacionales:');
    console.log(response.data);
    
    return response.data;
  } catch (error) {
    console.error('Error al obtener reservas:', error);
    throw error;
  }
}

// =============================================
// EJEMPLO 4: Custom Backend API
// =============================================

const API_BASE_URL = 'http://localhost:3001/api';

/**
 * Obtiene todos los bonos desde nuestro backend
 */
export async function getBonosFromBackend() {
  try {
    const response = await axios.get(`${API_BASE_URL}/bonds`);
    
    console.log('Bonos Argentinos:');
    response.data.forEach((bond: any) => {
      console.log(`${bond.ticker}: $${bond.price} (${bond.variation > 0 ? '+' : ''}${bond.variation}%)`);
    });
    
    return response.data;
  } catch (error) {
    console.error('Error al obtener bonos:', error);
    throw error;
  }
}

/**
 * Obtiene cotizaciones del dólar desde nuestro backend
 */
export async function getDolarFromBackend() {
  try {
    const response = await axios.get(`${API_BASE_URL}/dollar`);
    
    console.log('Cotizaciones del Dólar:');
    response.data.forEach((rate: any) => {
      console.log(`${rate.bank}: Compra $${rate.buy} | Venta $${rate.sell}`);
    });
    
    return response.data;
  } catch (error) {
    console.error('Error al obtener cotizaciones:', error);
    throw error;
  }
}

/**
 * Obtiene datos de criptomonedas desde nuestro backend
 */
export async function getCryptosFromBackend() {
  try {
    const response = await axios.get(`${API_BASE_URL}/crypto`);
    
    console.log('Criptomonedas:');
    response.data.forEach((crypto: any) => {
      console.log(`${crypto.name}: $${crypto.price} (${crypto.change24h > 0 ? '+' : ''}${crypto.change24h}%)`);
    });
    
    return response.data;
  } catch (error) {
    console.error('Error al obtener criptos:', error);
    throw error;
  }
}

// =============================================
// EJEMPLO 5: Uso con Promises.all (paralelo)
// =============================================

/**
 * Obtiene todos los datos en paralelo para mejor performance
 */
export async function getAllDataParallel() {
  try {
    console.log('Obteniendo todos los datos en paralelo...');
    
    const [bonos, dolar, cryptos] = await Promise.all([
      getBonosFromBackend(),
      getDolarFromBackend(),
      getCryptosFromBackend()
    ]);
    
    return {
      bonos,
      dolar,
      cryptos,
      timestamp: new Date().toISOString()
    };
  } catch (error) {
    console.error('Error al obtener datos:', error);
    throw error;
  }
}

// =============================================
// EJEMPLO 6: Manejo de errores y reintentos
// =============================================

/**
 * Función auxiliar para reintentar requests fallidos
 */
async function fetchWithRetry(
  fetchFn: () => Promise<any>, 
  maxRetries: number = 3,
  delay: number = 1000
): Promise<any> {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fetchFn();
    } catch (error) {
      if (i === maxRetries - 1) throw error;
      
      console.log(`Intento ${i + 1} falló, reintentando en ${delay}ms...`);
      await new Promise(resolve => setTimeout(resolve, delay));
      delay *= 2; // Backoff exponencial
    }
  }
}

/**
 * Ejemplo de uso con reintentos
 */
export async function getBitcoinPriceWithRetry() {
  return fetchWithRetry(getBitcoinPrice, 3, 1000);
}

// =============================================
// EJEMPLO 7: Caché simple en cliente
// =============================================

class SimpleCache {
  private cache: Map<string, { data: any; timestamp: number }> = new Map();
  private ttl: number;

  constructor(ttlSeconds: number = 30) {
    this.ttl = ttlSeconds * 1000;
  }

  set(key: string, data: any) {
    this.cache.set(key, {
      data,
      timestamp: Date.now()
    });
  }

  get(key: string): any | null {
    const item = this.cache.get(key);
    
    if (!item) return null;
    
    if (Date.now() - item.timestamp > this.ttl) {
      this.cache.delete(key);
      return null;
    }
    
    return item.data;
  }

  clear() {
    this.cache.clear();
  }
}

const cache = new SimpleCache(30); // 30 segundos

/**
 * Obtiene datos con caché
 */
export async function getCachedBitcoinPrice() {
  const cacheKey = 'bitcoin-price';
  
  // Intentar obtener del caché
  const cached = cache.get(cacheKey);
  if (cached) {
    console.log('Datos obtenidos del caché');
    return cached;
  }
  
  // Si no está en caché, hacer request
  console.log('Haciendo request a la API...');
  const data = await getBitcoinPrice();
  
  // Guardar en caché
  cache.set(cacheKey, data);
  
  return data;
}

// =============================================
// EJEMPLO 8: Testing con mock data
// =============================================

/**
 * Mock data para testing
 */
export const mockData = {
  bonds: [
    {
      ticker: 'AL30',
      name: 'ARGENTINA BONOS USD 2030',
      price: 52.75,
      variation: 2.34,
      volume: 15000000
    }
  ],
  dollar: [
    {
      bank: 'Banco Nación',
      buy: 950.00,
      sell: 990.00,
      lastUpdate: new Date().toISOString()
    }
  ],
  crypto: [
    {
      id: 'bitcoin',
      name: 'Bitcoin',
      symbol: 'btc',
      price: 98500.00,
      change24h: 2.45
    }
  ]
};

// =============================================
// EJEMPLO DE USO
// =============================================

// Ejecutar ejemplos (descomenta para probar)
/*
(async () => {
  try {
    // Ejemplo 1: Obtener dólar oficial
    await getDolarOficial();
    
    // Ejemplo 2: Obtener Bitcoin
    await getBitcoinPrice();
    
    // Ejemplo 3: Obtener todo en paralelo
    const allData = await getAllDataParallel();
    console.log('Todos los datos:', allData);
    
    // Ejemplo 4: Con caché
    await getCachedBitcoinPrice(); // Primera llamada: API
    await getCachedBitcoinPrice(); // Segunda llamada: Caché
    
  } catch (error) {
    console.error('Error en ejemplos:', error);
  }
})();
*/

export default {
  getDolarOficial,
  getDolarBlue,
  getAllDolares,
  getBitcoinPrice,
  getCryptoDetails,
  getCryptoHistory,
  getBonosFromBackend,
  getDolarFromBackend,
  getCryptosFromBackend,
  getAllDataParallel,
  getBitcoinPriceWithRetry,
  getCachedBitcoinPrice,
  mockData
};
