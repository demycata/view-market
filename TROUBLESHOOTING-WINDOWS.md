# 🔧 Solución de Problemas - Windows

## Error: Cannot find module 'src/server.ts'

Este es el error que estás viendo. Aquí están las soluciones:

### ✅ Solución Rápida (Manual)

**Paso 1: Verificar la estructura de carpetas**

Tu carpeta `backend` debe verse así:

```
backend/
├── src/
│   └── server.ts          ← El archivo debe estar DENTRO de src/
├── package.json
├── tsconfig.json
└── .env.example
```

**Paso 2: Mover el archivo si está mal ubicado**

Si `server.ts` está directamente en `backend/` (sin la carpeta `src/`), muévelo:

```powershell
# En PowerShell, dentro de la carpeta backend
mkdir src
move server.ts src\server.ts
```

**Paso 3: Verificar que quedó bien**

```powershell
# Ver el contenido
dir src
```

Deberías ver `server.ts` dentro de `src/`.

**Paso 4: Intentar de nuevo**

```powershell
npm run dev
```

### ✅ Solución Automática (Con Script)

Usa el script de instalación que te proporcioné:

```powershell
# En la carpeta raíz del proyecto (financial-dashboard)
.\setup-windows.ps1
```

Si PowerShell no te deja ejecutar scripts, primero ejecuta:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
```

Luego vuelve a intentar:

```powershell
.\setup-windows.ps1
```

## Otros Errores Comunes

### Error: "npm: command not found"

**Solución:** Instala Node.js desde https://nodejs.org

```powershell
# Verificar instalación
node --version
npm --version
```

### Error: "Port 3001 already in use"

**Solución 1:** Cerrar el proceso que usa el puerto

```powershell
# Ver qué usa el puerto 3001
netstat -ano | findstr :3001

# Matar el proceso (reemplaza PID con el número que viste)
taskkill /PID <PID> /F
```

**Solución 2:** Cambiar el puerto

Edita `backend/.env`:
```
PORT=3002
```

### Error: "Cannot find module 'express'"

**Solución:** Instalar dependencias

```powershell
cd backend
npm install
```

### Error: CORS en el navegador

**Verificar:** Que el backend esté corriendo en `http://localhost:3001`

**Verificar:** Que `backend/.env` tenga:
```
ALLOWED_ORIGINS=http://localhost:5173
```

## Estructura Completa Correcta

Así debe verse tu proyecto completo:

```
financial-dashboard/
│
├── backend/
│   ├── src/
│   │   └── server.ts          ← ¡IMPORTANTE! Dentro de src/
│   ├── node_modules/          (se crea con npm install)
│   ├── package.json
│   ├── tsconfig.json
│   ├── .env.example
│   └── .env                   (copiar de .env.example)
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx           ← ¡IMPORTANTE! Dentro de src/
│   │   └── main.tsx
│   ├── node_modules/         (se crea con npm install)
│   ├── index.html
│   ├── package.json
│   └── vite.config.ts
│
├── docs/
│   ├── ARCHITECTURE.md
│   ├── DEPLOYMENT.md
│   └── api-examples.ts
│
├── README.md
├── QUICKSTART.md
├── SUMMARY.md
├── LICENSE
└── .gitignore
```

## Checklist de Instalación

Marca cada paso cuando lo completes:

**Backend:**
- [ ] Carpeta `backend/src/` existe
- [ ] Archivo `server.ts` está en `backend/src/server.ts`
- [ ] Archivo `.env` existe (copiado de `.env.example`)
- [ ] `npm install` ejecutado sin errores
- [ ] `npm run dev` inicia el servidor
- [ ] Se ve el mensaje "Financial Dashboard API Server"

**Frontend:**
- [ ] Carpeta `frontend/src/` existe
- [ ] Archivos `App.jsx` y `main.tsx` están en `frontend/src/`
- [ ] Archivo `index.html` está en la raíz de `frontend/`
- [ ] `npm install` ejecutado sin errores
- [ ] `npm run dev` inicia el servidor
- [ ] Se abre en `http://localhost:5173`

**Navegador:**
- [ ] Dashboard se ve correctamente
- [ ] Los datos cargan (puede tardar unos segundos)
- [ ] No hay errores en la consola del navegador (F12)

## Comandos Útiles

### Verificar estructura
```powershell
# Ver estructura de backend
tree backend /F

# O manualmente
dir backend
dir backend\src
```

### Limpiar y reinstalar
```powershell
# Backend
cd backend
Remove-Item -Recurse -Force node_modules
Remove-Item package-lock.json
npm install

# Frontend
cd ..\frontend
Remove-Item -Recurse -Force node_modules
Remove-Item package-lock.json
npm install
```

### Ver logs en tiempo real
```powershell
# Backend (Terminal 1)
cd backend
npm run dev

# Frontend (Terminal 2)
cd frontend
npm run dev
```

## ¿Aún no funciona?

Si después de seguir todos estos pasos aún tienes problemas:

1. **Toma un screenshot** del error completo
2. **Verifica** que todos los archivos estén en las carpetas correctas
3. **Asegúrate** de tener Node.js >= 18.0.0 instalado
4. **Verifica** que no haya espacios o caracteres especiales en la ruta del proyecto

## Contacto

Si necesitas más ayuda, proporciona:
- Screenshot del error
- Resultado de `node --version`
- Resultado de `dir backend\src`
- Sistema operativo y versión de Windows

---

**¡No te rindas! Es solo un error de rutas, fácil de solucionar! 💪**
