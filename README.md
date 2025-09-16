# Entrega 2 - E-commerce (Handebars + Socket.IO) - Versión completa

Este proyecto es la versión mejorada de la Entrega 2. Incluye vistas con Bootstrap, Socket.IO para actualización en tiempo real y una colección de Postman para pruebas.

## Ejecutar el proyecto

1. Instalar dependencias:
```
npm install
```

2. Iniciar servidor en modo desarrollo:
```
npm run dev
```

El servidor corre en http://localhost:8080

## Vistas disponibles
- `/home` -> vista home (render server-side con Handlebars)
- `/realtimeproducts` -> vista con WebSockets (agrega/elimina productos en tiempo real)

## API (rest)
- `/api/products` CRUD para productos
- `/api/carts` endpoints para carritos

## Postman
Importa `ecommerce.postman_collection.json` para probar todos los endpoints.

