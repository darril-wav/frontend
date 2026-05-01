# Frontend – Pieces Manager

SPA (Single Page Application) desarrollada con React y Vite para gestionar proyectos, bloques y piezas de fabricación.

## Descripción

Interfaz desacoplada que consume las APIs REST del Auth Service y Pieces Service. Incluye autenticación, gestión completa de recursos, registro de fabricación con cálculo de diferencia de peso y reportes gráficos.

## Tecnologías

- React 18
- Vite
- React Router DOM
- Axios
- Chart.js / react-chartjs-2
- Context API (estado global)

## Estructura de páginas

| Ruta | Descripción |
|------|-------------|
| /login | Formulario de autenticación |
| /dashboard | Panel principal |
| /management | CRUD de proyectos, bloques y piezas |
| /form | Registro de fabricación de piezas |
| /report | Reporte gráfico de piezas por proyecto |

## Variables de entorno

Crea un archivo `.env` en la raíz del proyecto:

```env
VITE_AUTH_API_URL=http://localhost:8001/api
VITE_PIECES_API_URL=http://localhost:8002/api/v1
```

## Pasos de ejecución

```bash
# 1. Clonar el repositorio
git clone https://github.com/darril-wav/frontend.git
cd frontend

# 2. Instalar dependencias
npm install

# 3. Configurar variables de entorno
cp .env.example .env

# 4. Levantar el servidor de desarrollo
npm run dev

# 5. Abrir en el navegador
http://localhost:5173
```

## Requisitos previos

- Auth Service corriendo en http://localhost:8001
- Pieces Service corriendo en http://localhost:8002
- Node.js 18+

## Decisiones técnicas

- **Context API** sobre Redux para manejo de estado de autenticación — suficiente para el scope del proyecto y sin dependencias adicionales.
- **Axios interceptors** para agregar el token Bearer automáticamente en cada request al Pieces Service y manejar expiración de sesión (401).
- **React Router** con rutas privadas (PrivateRoute) que redirigen al login si no hay token.
- **Selects dependientes**: proyecto → bloque → pieza se cargan dinámicamente en cascada.
- **Formato de peso**: acepta coma como separador decimal (10,5) para compatibilidad con el formato colombiano.