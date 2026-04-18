# 🇦🇷 Mercado ARG - Financial Dashboard

Dashboard financiero en tiempo real para el mercado argentino. Muestra cotizaciones de bonos soberanos, tipos de cambio del dólar en diferentes bancos, y las principales criptomonedas.

![Dashboard Preview](https://via.placeholder.com/800x400/0f172a/3b82f6?text=Financial+Dashboard)

## ✨ Características

- 📊 **Bonos Argentinos**: Visualización de bonos soberanos (AL30, GD30, AL35, etc.) con precios, variaciones y gráficos históricos
- 💵 **Cotización del Dólar**: Precios de compra/venta en Banco Nación, Galicia, Santander y dólar blue
- ₿ **Criptomonedas**: Bitcoin, Ethereum y USDT con precios en USD, variación 24h y gráficos
- 🔄 **Actualización Automática**: Polling cada 30 segundos para datos actualizados
- 🌓 **Modo Oscuro/Claro**: Toggle entre temas
- 📱 **Responsive Design**: Funciona perfectamente en desktop, tablet y mobile
- ⚡ **Performance Optimizada**: Cacheo de datos en backend para reducir llamadas a APIs
- 🎨 **Diseño Moderno**: UI profesional con animaciones y efectos visuales

## 🏗️ Arquitectura

```
┌─────────────────┐
│   Frontend      │
│   React + TS    │  ← Usuario interactúa
│   Tailwind CSS  │
└────────┬────────┘
         │ HTTP/JSON
         ↓
┌─────────────────┐
│   Backend       │
│   Express + TS  │  ← Lógica de negocio
│   Node Cache    │
└────────┬────────┘
         │ HTTP/JSON
         ↓
┌─────────────────┐
│  APIs Externas  │
│  • DolarAPI     │  ← Fuentes de datos
│  • CoinGecko    │
│  • IOL/BYMA     │
└─────────────────┘
```

## 🛠️ Stack Tecnológico

### Frontend
- **Framework**: React 18 + TypeScript
- **Styling**: Tailwind CSS (diseño moderno)
- **Charts**: Recharts (gráficos interactivos)
- **Icons**: Lucide React
- **HTTP Client**: Axios
- **Build Tool**: Vite

### Backend
- **Runtime**: Node.js 18+
- **Framework**: Express
- **Language**: TypeScript
- **Cache**: node-cache (in-memory)
- **HTTP Client**: Axios
- **CORS**: Habilitado para desarrollo

### APIs Utilizadas

1. **DolarAPI.com** ([docs](https://dolarapi.com/docs/))
   - ✅ Gratuita, sin API key
   - Cotizaciones de dólar oficial, blue, MEP, CCL
   - Actualización en tiempo real

2. **CoinGecko API** ([docs](https://www.coingecko.com/api/documentation))
   - ✅ Plan demo gratuito
   - Datos de criptomonedas
   - Precios, market cap, volumen, gráficos históricos

3. **IOL/BYMA** (opcional)
   - Para datos reales de bonos argentinos
   - Requiere cuenta (gratuita) en InvertirOnline

## 📦 Instalación

### Prerrequisitos

- Node.js >= 18.0.0
- npm >= 9.0.0
- Git

### 1. Clonar el repositorio

```bash
git clone https://github.com/tu-usuario/financial-dashboard.git
cd financial-dashboard
```

### 2. Configurar Backend

```bash
# Navegar a la carpeta backend
cd backend

# Instalar dependencias
npm install

# Copiar archivo de entorno
cp .env.example .env

# Editar .env con tus configuraciones (opcional)
# nano .env
```

### 3. Configurar Frontend

```bash
# Navegar a la carpeta frontend
cd ../frontend

# Instalar dependencias
npm install
```

## 🚀 Ejecución Local

### Opción 1: Desarrollo (recomendado)

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```
El backend estará corriendo en `http://localhost:3001`

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```
El frontend estará corriendo en `http://localhost:5173`

Abre tu navegador en `http://localhost:5173`

### Opción 2: Producción

**Backend:**
```bash
cd backend
npm run build
npm start
```

**Frontend:**
```bash
cd frontend
npm run build
npm run preview
```

## 📁 Estructura del Proyecto

```
financial-dashboard/
├── backend/
│   ├── src/
│   │   ├── server.ts          # Servidor principal
│   │   ├── routes/            # Endpoints de la API
│   │   ├── services/          # Lógica de negocio
│   │   ├── utils/             # Utilidades
│   │   └── types/             # TypeScript types
│   ├── package.json
│   ├── tsconfig.json
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── App.tsx            # Componente principal
│   │   ├── components/        # Componentes reutilizables
│   │   │   ├── BondCard.tsx
│   │   │   ├── DollarCard.tsx
│   │   │   └── CryptoCard.tsx
│   │   ├── hooks/             # Custom hooks
│   │   ├── utils/             # Utilidades
│   │   └── types/             # TypeScript types
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   └── tailwind.config.js
└── README.md
```

## 🔌 API Endpoints

### Backend API

**Base URL**: `http://localhost:3001/api`

#### GET /api/bonds
Obtiene información de bonos argentinos.

**Response:**
```json
[
  {
    "ticker": "AL30",
    "name": "ARGENTINA BONOS USD 2030",
    "price": 52.75,
    "variation": 2.34,
    "volume": 15000000,
    "chartData": [...]
  }
]
```

#### GET /api/dollar
Obtiene cotizaciones del dólar.

**Response:**
```json
[
  {
    "bank": "Banco Nación",
    "buy": 950.00,
    "sell": 990.00,
    "lastUpdate": "2024-04-17T10:30:00.000Z"
  }
]
```

#### GET /api/crypto
Obtiene datos de criptomonedas.

**Response:**
```json
[
  {
    "id": "bitcoin",
    "name": "Bitcoin",
    "symbol": "btc",
    "price": 98500.00,
    "change24h": 2.45,
    "marketCap": 1950000000000,
    "volume24h": 35000000000,
    "image": "https://...",
    "chartData": [...]
  }
]
```

#### GET /api/health
Verifica el estado del servidor.

**Response:**
```json
{
  "status": "OK",
  "timestamp": "2024-04-17T10:30:00.000Z",
  "cache": {
    "keys": 3,
    "stats": {...}
  }
}
```

## 🎨 Personalización

### Cambiar colores del tema

Edita los colores en `frontend/src/App.tsx`:

```css
/* Modo oscuro */
.dark-mode {
  background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
}

/* Modo claro */
.light-mode {
  background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
}
```

### Agregar más bonos

Edita el array en `backend/src/server.ts`:

```typescript
const bondsData = [
  {
    ticker: 'TU_BONO',
    name: 'NOMBRE DEL BONO',
    price: 50.00,
    variation: 1.5,
    volume: 10000000,
    chartData: generateChartData(50.00, 20, 0.03)
  },
  // ... más bonos
];
```

### Cambiar intervalo de actualización

En `frontend/src/App.tsx`:

```typescript
// Cambiar de 30000 (30s) a tu preferencia
const interval = setInterval(fetchData, 60000); // 60 segundos
```

## 🔒 Seguridad

- ✅ CORS configurado para orígenes específicos
- ✅ Variables de entorno para datos sensibles
- ✅ Rate limiting (opcional, agregar middleware)
- ✅ Validación de datos de entrada
- ⚠️ No almacena información sensible del usuario
- ⚠️ Las API keys (si se usan) deben estar en .env

## 🚧 Mejoras Futuras

- [ ] Implementar WebSockets para actualizaciones en tiempo real
- [ ] Agregar autenticación de usuarios
- [ ] Sistema de alertas personalizadas
- [ ] Exportar reportes en PDF/Excel
- [ ] Agregar más indicadores financieros (CEDEARs, Acciones)
- [ ] Integración con más exchanges de criptomonedas
- [ ] Modo comparación histórica
- [ ] PWA para uso offline
- [ ] Tests unitarios y de integración
- [ ] CI/CD pipeline

## 🐛 Troubleshooting

### Error: Cannot connect to backend

**Solución**: Asegúrate de que el backend esté corriendo en el puerto correcto:
```bash
cd backend
npm run dev
```

### Error: CORS policy

**Solución**: Verifica que el frontend esté en la lista de orígenes permitidos en `backend/.env`:
```env
ALLOWED_ORIGINS=http://localhost:5173
```

### APIs devuelven datos de ejemplo

**Solución**: Las APIs externas pueden estar caídas. Los datos de ejemplo se muestran como fallback. Verifica tu conexión a internet y el estado de las APIs:
- DolarAPI: https://dolarapi.com
- CoinGecko: https://www.coingecko.com/api/documentation

## 📄 Licencia

MIT License - ver [LICENSE](LICENSE) para más detalles.

## 👥 Contribuciones

Las contribuciones son bienvenidas! Por favor:

1. Fork el proyecto
2. Crea tu Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push al Branch (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📞 Contacto

- Email: dev@mercadoarg.com
- Twitter: [@MercadoARG](https://twitter.com/MercadoARG)
- Discord: [Join our community](https://discord.gg/mercadoarg)

## 🙏 Agradecimientos

- [DolarAPI.com](https://dolarapi.com) - API gratuita de cotizaciones
- [CoinGecko](https://www.coingecko.com) - API de criptomonedas
- [Recharts](https://recharts.org) - Librería de gráficos
- [Lucide](https://lucide.dev) - Iconografía

---

⭐ Si este proyecto te fue útil, dale una estrella en GitHub!
