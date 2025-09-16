import express from 'express';
import { engine } from 'express-handlebars';
import { Server } from 'socket.io';
import http from 'http';
import path from 'path';
import productsRouter from './routes/products.routes.js';
import cartsRouter from './routes/carts.routes.js';
import viewsRouter from './routes/views.routes.js';
import ProductManager from './managers/ProductManager.js';

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = process.env.PORT || 8080;
const __dirname = path.resolve();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/public', express.static(path.join(__dirname, 'src/public')));

// Handlebars
app.engine('handlebars', engine());
app.set('view engine', 'handlebars');
app.set('views', path.join(__dirname, 'src/views'));

// Routers
app.use('/api/products', productsRouter);
app.use('/api/carts', cartsRouter);
app.use('/', viewsRouter);

// Root redirect to home
app.get('/', (req, res) => {
  res.redirect('/home');
});

// Socket.IO integration
const productManager = new ProductManager();

io.on('connection', async (socket) => {
  console.log('Nuevo cliente conectado', socket.id);

  // Send initial products list
  const products = await productManager.getProducts();
  socket.emit('products', products);

  // Receive new product via socket from client; add and broadcast updated list
  socket.on('newProduct', async (data) => {
    try {
      await productManager.addProduct(data);
      const updated = await productManager.getProducts();
      io.emit('products', updated);
    } catch (err) {
      socket.emit('error', { message: err.message });
    }
  });

  // Receive delete request
  socket.on('deleteProduct', async (id) => {
    try {
      await productManager.deleteProduct(id);
      const updated = await productManager.getProducts();
      io.emit('products', updated);
    } catch (err) {
      socket.emit('error', { message: err.message });
    }
  });
});

// Start server with error handling for port in use
server.listen(PORT, () => {
  console.log(`Servidor escuchando en http://localhost:${PORT}`);
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`Puerto ${PORT} en uso — usa otro puerto o mata el proceso que lo usa.`);
  } else {
    console.error('Error del servidor:', err);
  }
});
