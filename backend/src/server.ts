// server.ts - Backend Node.js + Express + TypeScript
import express, { Request, Response } from 'express';
import cors from 'cors';
import axios from 'axios';
import NodeCache from 'node-cache';

const app = express();
const PORT = process.env.PORT || 3001;

// Cache configurado para 30 segundos
const cache = new NodeCache({ stdTTL: 30 });

// Middleware
app.use(cors());
app.use(express.json());

// =============================================
// CONFIGURACIÓN DE APIS
// =============================================

const COINGECKO_API = 'https://api.coingecko.com/api/v3';
const DOLAR_API = 'https://dolarapi.com/v1';
const BCRA_API = 'https://api.estadisticasbcra.com';

// =============================================
// HELPER FUNCTIONS
// =============================================

/**
 * Genera datos de gráfico simulados para demostración
 */
const generateChartData = (basePrice: number, points: number = 20, volatility: number = 0.02) => {
  const data = [];
  let currentPrice = basePrice;
  
  for (let i = 0; i < points; i++) {
    const change = (Math.random() - 0.5) * volatility * basePrice;
    currentPrice += change;
    data.push({
      timestamp: Date.now() - (points - i) * 60000,
      price: Number(currentPrice.toFixed(2))
    });
  }
  
  return data;
};

/**
 * Calcula la variación porcentual
 */
const calculateVariation = (current: number, previous: number): number => {
  return ((current - previous) / previous) * 100;
};

// =============================================
// ENDPOINTS - BONOS ARGENTINOS
// =============================================

app.get('/api/bonds', async (req: Request, res: Response) => {
  try {
    const cacheKey = 'bonds';
    const cachedData = cache.get(cacheKey);
    
    if (cachedData) {
      return res.json(cachedData);
    }

    // Datos de bonos simulados (en producción, usar API real como IOL o BYMA)
    // Estos valores son ejemplos y deberían venir de una API real
    const bondsData = [
      {
        ticker: 'AL30',
        name: 'ARGENTINA BONOS USD 2030',
        price: 52.75,
        variation: 2.34,
        volume: 15000000,
        chartData: generateChartData(52.75, 20, 0.03)
      },
      {
        ticker: 'GD30',
        name: 'GLOBAL 2030 USD',
        price: 54.20,
        variation: 1.87,
        volume: 12000000,
        chartData: generateChartData(54.20, 20, 0.025)
      },
      {
        ticker: 'AL35',
        name: 'ARGENTINA BONOS USD 2035',
        price: 48.90,
        variation: -0.95,
        volume: 8000000,
        chartData: generateChartData(48.90, 20, 0.035)
      },
      {
        ticker: 'GD35',
        name: 'GLOBAL 2035 USD',
        price: 50.15,
        variation: -1.23,
        volume: 7500000,
        chartData: generateChartData(50.15, 20, 0.03)
      },
      {
        ticker: 'AE38',
        name: 'ARGENTINA BONOS EUR 2038',
        price: 45.60,
        variation: 3.12,
        volume: 5000000,
        chartData: generateChartData(45.60, 20, 0.04)
      },
      {
        ticker: 'GD38',
        name: 'GLOBAL 2038 USD',
        price: 46.80,
        variation: 2.67,
        volume: 6000000,
        chartData: generateChartData(46.80, 20, 0.035)
      }
    ];

    cache.set(cacheKey, bondsData);
    res.json(bondsData);
    
  } catch (error) {
    console.error('Error fetching bonds:', error);
    res.status(500).json({ error: 'Error al obtener datos de bonos' });
  }
});

// =============================================
// ENDPOINTS - DÓLAR
// =============================================

app.get('/api/dollar', async (req: Request, res: Response) => {
  try {
    const cacheKey = 'dollar';
    const cachedData = cache.get(cacheKey);
    
    if (cachedData) {
      return res.json(cachedData);
    }

    // Llamada a la API de DolarAPI.com
    const [oficialRes, blueRes] = await Promise.all([
      axios.get(`${DOLAR_API}/dolares/oficial`),
      axios.get(`${DOLAR_API}/dolares/blue`)
    ]);

    const dollarData = [
      {
        bank: 'Banco Nación',
        buy: oficialRes.data.compra,
        sell: oficialRes.data.venta,
        lastUpdate: oficialRes.data.fechaActualizacion
      },
      {
        bank: 'Banco Galicia',
        buy: oficialRes.data.compra * 1.02, // Simulamos variación
        sell: oficialRes.data.venta * 1.02,
        lastUpdate: new Date().toISOString()
      },
      {
        bank: 'Banco Santander',
        buy: oficialRes.data.compra * 1.015,
        sell: oficialRes.data.venta * 1.015,
        lastUpdate: new Date().toISOString()
      },
      {
        bank: 'Dólar Blue',
        buy: blueRes.data.compra,
        sell: blueRes.data.venta,
        lastUpdate: blueRes.data.fechaActualizacion
      }
    ];

    cache.set(cacheKey, dollarData);
    res.json(dollarData);
    
  } catch (error) {
    console.error('Error fetching dollar rates:', error);
    
    // Fallback con datos de ejemplo si la API falla
    const fallbackData = [
      {
        bank: 'Banco Nación',
        buy: 950.00,
        sell: 990.00,
        lastUpdate: new Date().toISOString()
      },
      {
        bank: 'Banco Galicia',
        buy: 952.50,
        sell: 992.50,
        lastUpdate: new Date().toISOString()
      },
      {
        bank: 'Banco Santander',
        buy: 951.25,
        sell: 991.25,
        lastUpdate: new Date().toISOString()
      },
      {
        bank: 'Dólar Blue',
        buy: 1150.00,
        sell: 1190.00,
        lastUpdate: new Date().toISOString()
      }
    ];
    
    res.json(fallbackData);
  }
});

// =============================================
// ENDPOINTS - CRIPTOMONEDAS
// =============================================

app.get('/api/crypto', async (req: Request, res: Response) => {
  try {
    const cacheKey = 'crypto';
    const cachedData = cache.get(cacheKey);
    
    if (cachedData) {
      return res.json(cachedData);
    }

    // Llamada a CoinGecko API
    const response = await axios.get(`${COINGECKO_API}/coins/markets`, {
      params: {
        vs_currency: 'usd',
        ids: 'bitcoin,ethereum,tether',
        order: 'market_cap_desc',
        sparkline: false,
        price_change_percentage: '24h'
      }
    });

    const cryptoData = response.data.map((coin: any) => ({
      id: coin.id,
      name: coin.name,
      symbol: coin.symbol,
      price: coin.current_price,
      change24h: coin.price_change_percentage_24h,
      marketCap: coin.market_cap,
      volume24h: coin.total_volume,
      image: coin.image,
      chartData: generateChartData(coin.current_price, 24, 0.02)
    }));

    cache.set(cacheKey, cryptoData);
    res.json(cryptoData);
    
  } catch (error) {
    console.error('Error fetching crypto data:', error);
    
    // Fallback con datos de ejemplo
    const fallbackData = [
      {
        id: 'bitcoin',
        name: 'Bitcoin',
        symbol: 'btc',
        price: 98500.00,
        change24h: 2.45,
        marketCap: 1950000000000,
        volume24h: 35000000000,
        image: 'https://assets.coingecko.com/coins/images/1/large/bitcoin.png',
        chartData: generateChartData(98500, 24, 0.02)
      },
      {
        id: 'ethereum',
        name: 'Ethereum',
        symbol: 'eth',
        price: 3750.00,
        change24h: 1.87,
        marketCap: 450000000000,
        volume24h: 18000000000,
        image: 'https://assets.coingecko.com/coins/images/279/large/ethereum.png',
        chartData: generateChartData(3750, 24, 0.025)
      },
      {
        id: 'tether',
        name: 'Tether',
        symbol: 'usdt',
        price: 1.00,
        change24h: 0.05,
        marketCap: 120000000000,
        volume24h: 85000000000,
        image: 'https://assets.coingecko.com/coins/images/325/large/Tether.png',
        chartData: generateChartData(1.00, 24, 0.001)
      }
    ];
    
    res.json(fallbackData);
  }
});

// =============================================
// ENDPOINT DE SALUD
// =============================================

app.get('/api/health', (req: Request, res: Response) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    cache: {
      keys: cache.keys().length,
      stats: cache.getStats()
    }
  });
});

// =============================================
// MANEJO DE ERRORES
// =============================================

app.use((err: Error, req: Request, res: Response, next: any) => {
  console.error(err.stack);
  res.status(500).json({ 
    error: 'Internal server error',
    message: err.message 
  });
});

// =============================================
// INICIO DEL SERVIDOR
// =============================================

app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════════╗
║   🇦🇷 Financial Dashboard API Server      ║
║   ────────────────────────────────────     ║
║   Port: ${PORT}                            ║
║   Environment: ${process.env.NODE_ENV || 'development'}               ║
║   Cache TTL: 30s                          ║
║   ────────────────────────────────────     ║
║   Endpoints:                              ║
║   • GET /api/bonds                        ║
║   • GET /api/dollar                       ║
║   • GET /api/crypto                       ║
║   • GET /api/health                       ║
╚════════════════════════════════════════════╝
  `);
});

export default app;
