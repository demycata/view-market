# 📐 Arquitectura del Sistema - Financial Dashboard

## Visión General

Este documento describe la arquitectura técnica de la aplicación Financial Dashboard, un sistema de visualización de datos financieros en tiempo real para el mercado argentino.

## 🎯 Objetivos de Diseño

1. **Escalabilidad**: Capacidad de manejar múltiples usuarios simultáneos
2. **Performance**: Respuestas rápidas mediante cacheo inteligente
3. **Mantenibilidad**: Código limpio y bien estructurado
4. **Resiliencia**: Manejo robusto de errores y datos de fallback
5. **Extensibilidad**: Fácil agregar nuevos módulos y funcionalidades

## 🏛️ Arquitectura de Alto Nivel

```
┌─────────────────────────────────────────────────────────────┐
│                        USUARIO                              │
│                    (Navegador Web)                          │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       │ HTTPS
                       │
┌──────────────────────▼──────────────────────────────────────┐
│                    FRONTEND LAYER                           │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ React Application (SPA)                             │   │
│  │ • Components (UI)                                   │   │
│  │ • State Management (useState, useEffect)            │   │
│  │ • HTTP Client (Axios)                               │   │
│  │ • Charts (Recharts)                                 │   │
│  └─────────────────────────────────────────────────────┘   │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       │ REST API (JSON)
                       │
┌──────────────────────▼──────────────────────────────────────┐
│                    BACKEND LAYER                            │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ Express Server (Node.js)                            │   │
│  │ • REST API Endpoints                                │   │
│  │ • Request/Response Handling                         │   │
│  │ • CORS & Security                                   │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ Cache Layer (node-cache)                            │   │
│  │ • In-Memory Storage                                 │   │
│  │ • TTL: 30 seconds                                   │   │
│  │ • Reduces API calls                                 │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ Business Logic Layer                                │   │
│  │ • Data Aggregation                                  │   │
│  │ • Data Transformation                               │   │
│  │ • Error Handling                                    │   │
│  └─────────────────────────────────────────────────────┘   │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       │ HTTP/HTTPS
                       │
┌──────────────────────▼──────────────────────────────────────┐
│                  EXTERNAL APIs LAYER                        │
│  ┌─────────────┐  ┌─────────────┐  ┌──────────────┐       │
│  │ DolarAPI    │  │ CoinGecko   │  │ IOL/BYMA     │       │
│  │ .com        │  │ API         │  │ (opcional)   │       │
│  └─────────────┘  └─────────────┘  └──────────────┘       │
└─────────────────────────────────────────────────────────────┘
```

## 🔧 Componentes Principales

### 1. Frontend (React + TypeScript)

#### Estructura de Componentes

```
App (Root)
├── Header
│   ├── Logo
│   ├── CurrencyToggle
│   ├── RefreshButton
│   └── ThemeToggle
├── BondsSection
│   └── BondCard[] (6 items)
│       ├── BondHeader
│       ├── BondMetrics
│       └── BondChart
├── DollarSection
│   └── DollarCard[] (4 items)
│       ├── DollarHeader
│       ├── DollarRates
│       └── DollarFooter
└── CryptoSection
    └── CryptoCard[] (3 items)
        ├── CryptoHeader
        ├── CryptoPrice
        ├── CryptoStats
        └── CryptoChart
```

#### Estado de la Aplicación

```typescript
interface AppState {
  bonds: Bond[];
  dollarRates: DollarRate[];
  cryptos: Crypto[];
  loading: boolean;
  error: string | null;
  lastUpdate: Date;
  darkMode: boolean;
  selectedCurrency: 'USD' | 'ARS';
}
```

#### Flujo de Datos

1. **Montaje inicial**: `useEffect` ejecuta `fetchData()`
2. **Fetch de datos**: 3 llamadas paralelas al backend
3. **Actualización del estado**: `setState` con los datos recibidos
4. **Re-render**: React actualiza la UI
5. **Polling**: Cada 30s se ejecuta `fetchData()` automáticamente

### 2. Backend (Node.js + Express)

#### Endpoints

| Método | Ruta           | Descripción                    | Cache |
|--------|----------------|--------------------------------|-------|
| GET    | /api/bonds     | Bonos argentinos               | 30s   |
| GET    | /api/dollar    | Cotizaciones del dólar         | 30s   |
| GET    | /api/crypto    | Datos de criptomonedas         | 30s   |
| GET    | /api/health    | Estado del servidor            | No    |

#### Middleware Stack

```
Request
  ↓
CORS Middleware
  ↓
JSON Parser
  ↓
Route Handler
  ↓
Cache Check
  ↓
External API Call (si no hay cache)
  ↓
Cache Store
  ↓
Response Transform
  ↓
Error Handler
  ↓
Response
```

#### Cache Strategy

```typescript
// Configuración del cache
const cache = new NodeCache({ 
  stdTTL: 30,           // Time to live: 30 segundos
  checkperiod: 60,      // Limpieza cada 60 segundos
  useClones: false      // Performance optimization
});

// Flujo de cache
1. Request → Check cache
   ├─ Hit → Return cached data
   └─ Miss → Fetch from API → Store in cache → Return data
```

### 3. APIs Externas

#### DolarAPI.com

**Propósito**: Cotizaciones del dólar en tiempo real

**Endpoints utilizados**:
- `GET /v1/dolares/oficial` - Dólar oficial
- `GET /v1/dolares/blue` - Dólar blue

**Características**:
- ✅ Gratuita
- ✅ Sin API key
- ✅ CORS habilitado
- ✅ Alta disponibilidad

#### CoinGecko API

**Propósito**: Datos de criptomonedas

**Endpoints utilizados**:
- `GET /api/v3/coins/markets` - Datos de mercado

**Características**:
- ✅ Plan demo gratuito
- ⚠️ Rate limit: 10-50 calls/min
- ✅ Datos completos (precio, market cap, volumen)

## 🔄 Flujo de Datos Completo

### Caso de Uso: Usuario abre la aplicación

```
1. Usuario navega a http://localhost:5173
   ↓
2. React monta el componente App
   ↓
3. useEffect(() => { fetchData() }, [])
   ↓
4. Frontend hace 3 llamadas paralelas:
   • GET /api/bonds
   • GET /api/dollar
   • GET /api/crypto
   ↓
5. Backend recibe requests
   ↓
6. Para cada endpoint:
   a. Verifica cache
      ├─ Si existe y es válido → Retorna cached data
      └─ Si no existe o expiró:
          ↓
          b. Llama a API externa
          ↓
          c. Transforma datos
          ↓
          d. Guarda en cache
          ↓
          e. Retorna datos
   ↓
7. Frontend recibe las 3 respuestas
   ↓
8. Actualiza estado con setState
   ↓
9. React re-renderiza componentes
   ↓
10. UI muestra datos al usuario
   ↓
11. Después de 30 segundos, se repite desde paso 4
```

## 🚀 Performance Optimizations

### 1. Cacheo en Backend

**Beneficio**: Reduce llamadas a APIs externas de ~100ms a ~1ms

```typescript
// Sin cache: 3 API calls × 100ms = 300ms
// Con cache: 3 cache hits × 1ms = 3ms
// Mejora: 100x más rápido
```

### 2. Llamadas Paralelas

**Beneficio**: Reduce tiempo total de carga

```typescript
// Secuencial: 100ms + 100ms + 100ms = 300ms
// Paralelo: max(100ms, 100ms, 100ms) = 100ms
// Mejora: 3x más rápido
```

### 3. Code Splitting (Vite)

**Beneficio**: Carga inicial más rápida

```typescript
// Vendor chunks separados:
• react-vendor.js (~150KB)
• chart-vendor.js (~80KB)
• icon-vendor.js (~30KB)

// Permite caching eficiente del browser
```

### 4. Optimización de Re-renders

**Beneficio**: Reduce trabajo de React

```typescript
// Uso de React.memo para componentes puros
// Evita re-renders innecesarios cuando props no cambian
```

## 🔒 Seguridad

### CORS Configuration

```typescript
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(',') || 
          ['http://localhost:5173'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
```

### Variables de Entorno

```bash
# Nunca commits estos valores al repo
PORT=3001
NODE_ENV=production
COINGECKO_API_KEY=your_key_here
```

### Rate Limiting (futuro)

```typescript
// Implementar express-rate-limit
import rateLimit from 'express-rate-limit';

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100 // 100 requests por ventana
});

app.use('/api/', limiter);
```

## 📊 Escalabilidad

### Escenario Actual (1-100 usuarios)

```
┌────────────┐
│  Frontend  │
└─────┬──────┘
      │
      ↓
┌────────────┐    ┌──────────┐
│  Backend   │───→│  Cache   │
└─────┬──────┘    └──────────┘
      │
      ↓
┌────────────┐
│ External   │
│   APIs     │
└────────────┘
```

**Capacidad**: ~1000 req/min

### Escenario Futuro (1K-10K usuarios)

```
      Load Balancer
           │
    ┌──────┴──────┐
    ↓             ↓
Backend 1     Backend 2
    │             │
    └──────┬──────┘
           ↓
       Redis Cache
           │
    ┌──────┴──────┐
    ↓             ↓
 API Pool 1   API Pool 2
```

**Mejoras necesarias**:
1. Redis para cache distribuido
2. Load balancer (Nginx)
3. Múltiples instancias del backend
4. Rate limiting por usuario
5. CDN para assets estáticos

## 🧪 Testing Strategy

### Frontend Tests

```typescript
// Unit Tests
• Components: render correctamente
• Hooks: manejo de estado
• Utils: transformaciones de datos

// Integration Tests
• API calls: mock responses
• User interactions: click, scroll
• Estado global: flujo completo

// E2E Tests (Playwright/Cypress)
• User journey completo
• Performance metrics
```

### Backend Tests

```typescript
// Unit Tests
• Endpoints: respuestas correctas
• Cache: hit/miss behavior
• Transformers: formato de datos

// Integration Tests
• API externa: manejo de errores
• Cache layer: expiration
• Error handlers: edge cases
```

## 📈 Monitoreo (futuro)

### Métricas Clave

1. **Performance**
   - Response time por endpoint
   - Cache hit ratio
   - API call latency

2. **Reliability**
   - Error rate
   - Uptime
   - API availability

3. **Usage**
   - Requests por minuto
   - Usuarios activos
   - Endpoints más usados

### Herramientas Sugeridas

- **Application Monitoring**: New Relic, DataDog
- **Error Tracking**: Sentry
- **Logs**: Winston + CloudWatch/Papertrail
- **Analytics**: Google Analytics, Mixpanel

## 🔮 Roadmap de Arquitectura

### Fase 1 (Actual)
- ✅ Monolito con cache in-memory
- ✅ REST API simple
- ✅ Polling para updates

### Fase 2 (3-6 meses)
- [ ] Redis para cache distribuido
- [ ] WebSockets para datos en tiempo real
- [ ] Rate limiting
- [ ] Logging estructurado

### Fase 3 (6-12 meses)
- [ ] Microservicios
- [ ] Message queue (RabbitMQ/Kafka)
- [ ] Service mesh
- [ ] Auto-scaling

### Fase 4 (12+ meses)
- [ ] Multi-región deployment
- [ ] Event sourcing
- [ ] CQRS pattern
- [ ] Machine learning para predicciones

## 📚 Referencias

- [React Documentation](https://react.dev)
- [Express.js Guide](https://expressjs.com)
- [Node.js Best Practices](https://github.com/goldbergyoni/nodebestpractices)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [RESTful API Design](https://restfulapi.net/)

---

**Última actualización**: 2024-04-17
**Autor**: Financial Dashboard Team
**Versión**: 1.0
