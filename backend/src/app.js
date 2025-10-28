// Configurar variables de entorno ANTES que todo
require('dotenv').config();

const express = require('express');
const cors = require('cors');
// eslint-disable-next-line import/no-extraneous-dependencies
const { errors } = require('celebrate');
const connectDB = require('./config/database');
const usersRoutes = require('./routes/users.routes');
const cardsRoutes = require('./routes/cards.routes');
const { createUser, login } = require('./controllers/users.controller');
const errorHandler = require('./middlewares/errorHandler');
const { NotFoundError } = require('./utils/errors');
const { validateRegister, validateLogin } = require('./middlewares/validation');

const app = express();
connectDB();

// 🌐 Configuración CORS dinámica
const allowedOrigins = process.env.FRONTEND_URL
  ? process.env.FRONTEND_URL.split(',')
  : ['http://localhost:5173', 'http://localhost:5174'];

const corsOptions = {
  origin: allowedOrigins,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};

app.use(cors(corsOptions));
app.use(express.json());

// 🆕 RUTAS PÚBLICAS (no necesitan autenticación)
app.post('/api/signup', validateRegister, createUser);
app.post('/api/signin', validateLogin, login);

// Middleware de autorización (verifica JWT)
const authenticateToken = require('./middlewares/auth');

// 🔐 RUTAS PROTEGIDAS (necesitan autenticación)
app.use('/api/users', authenticateToken, usersRoutes);
app.use('/api/cards', authenticateToken, cardsRoutes);

// Middleware para rutas no encontradas
app.use((req, res, next) => {
  const error = new NotFoundError('Recurso solicitado no encontrado');
  next(error); // Pasa el error al middleware de errores
});

// 🚨 MIDDLEWARE DE MANEJO DE ERRORES (debe ir al final)
// Primero los errores de celebrate (validación)
app.use(errors());
// Luego nuestro middleware personalizado
app.use(errorHandler);

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en puerto ${PORT}`);
  console.log(`📝 Entorno: ${process.env.NODE_ENV || 'development'}`);
});
