# 🚀 Inicio Rápido - Financial Dashboard

## ¡Empecemos!

Esta guía te llevará de 0 a tener la aplicación corriendo en **menos de 5 minutos**.

## 📋 Prerrequisitos

Asegúrate de tener instalado:
- Node.js >= 18.0.0
- npm >= 9.0.0

Verifica con:
```bash
node --version
npm --version
```

## ⚡ Instalación Rápida

### Paso 1: Configurar Backend (Terminal 1)

```bash
# Navegar a la carpeta backend
cd backend

# Instalar dependencias
npm install

# Copiar archivo de configuración
cp .env.example .env

# Iniciar servidor de desarrollo
npm run dev
```

**Resultado esperado:**
```
╔════════════════════════════════════════════╗
║   🇦🇷 Financial Dashboard API Server      ║
║   Port: 3001                               ║
╚════════════════════════════════════════════╝
```

### Paso 2: Configurar Frontend (Terminal 2)

```bash
# Navegar a la carpeta frontend
cd frontend

# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npm run dev
```

**Resultado esperado:**
```
VITE ready in 500 ms
➜  Local:   http://localhost:5173/
```

### Paso 3: Abrir en el Navegador

Abre tu navegador en: **http://localhost:5173**

¡Listo! 🎉 Deberías ver el dashboard funcionando.

## 🎨 Vista Previa

El dashboard incluye:
- **Bonos Argentinos**: AL30, GD30, AL35, GD35, AE38, GD38
- **Cotizaciones del Dólar**: Banco Nación, Galicia, Santander, Blue
- **Criptomonedas**: Bitcoin, Ethereum, USDT

## 🔄 Actualización Automática

Los datos se actualizan automáticamente cada 30 segundos.

## 🌓 Características

- ✅ Modo Oscuro/Claro (botón en el header)
- ✅ Selector de Moneda USD/ARS
- ✅ Botón de refresh manual
- ✅ Diseño responsive
- ✅ Gráficos interactivos

## 📂 Estructura del Proyecto

```
financial-dashboard/
├── backend/
│   ├── src/
│   │   └── server.ts         ← Servidor Express
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── src/
│   │   └── App.jsx          ← Aplicación React
│   ├── package.json
│   └── vite.config.ts
├── docs/
│   ├── ARCHITECTURE.md      ← Arquitectura detallada
│   ├── DEPLOYMENT.md        ← Guía de despliegue
│   └── api-examples.ts      ← Ejemplos de uso de APIs
└── README.md                ← Documentación completa
```

## 🐛 Troubleshooting

### Error: Port 3001 already in use

```bash
# Verificar qué proceso está usando el puerto
lsof -i :3001

# Matar el proceso
kill -9 <PID>

# O cambiar el puerto en backend/.env
PORT=3002
```

### Error: Cannot connect to backend

Asegúrate de que:
1. El backend está corriendo en http://localhost:3001
2. El frontend está corriendo en http://localhost:5173
3. No hay errores en la consola del backend

### Error: CORS policy

Verifica que en `backend/.env` esté configurado:
```env
ALLOWED_ORIGINS=http://localhost:5173
```

## 📚 Próximos Pasos

1. **Lee la documentación completa**: `README.md`
2. **Entiende la arquitectura**: `docs/ARCHITECTURE.md`
3. **Aprende a desplegar**: `docs/DEPLOYMENT.md`
4. **Explora los ejemplos de APIs**: `docs/api-examples.ts`

## 🎯 Scripts Útiles

### Backend
```bash
npm run dev      # Desarrollo con hot-reload
npm run build    # Compilar TypeScript
npm start        # Producción
npm test         # Ejecutar tests
```

### Frontend
```bash
npm run dev      # Desarrollo
npm run build    # Build para producción
npm run preview  # Preview del build
```

## 🔗 APIs Utilizadas

- **DolarAPI.com**: Cotizaciones del dólar (gratis, sin API key)
- **CoinGecko**: Datos de criptomonedas (plan demo gratis)
- **Simuladas**: Bonos argentinos (datos de ejemplo)

## 💡 Consejos

1. **Mantén ambas terminales abiertas** para ver los logs
2. **Usa el modo oscuro** para mejor visualización
3. **Actualiza manualmente** si los datos tardan en cargar
4. **Consulta la documentación** para personalizar

## 📞 ¿Necesitas ayuda?

- Revisa el `README.md` completo
- Lee la sección de Troubleshooting
- Verifica los logs del backend y frontend
- Consulta los ejemplos en `docs/api-examples.ts`

---

**¡Disfruta tu dashboard financiero! 🇦🇷📊**
