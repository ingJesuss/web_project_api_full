/**
 * Middleware centralizado para el manejo de errores
 *
 * ¿Por qué necesitamos esto?
 * - Estandariza todas las respuestas de error
 * - Oculta información sensible del servidor
 * - Simplifica el manejo de errores en controladores
 * - Permite logging centralizado de errores
 */

const errorHandler = (err, req, res, next) => {
  // Logging del error para debugging (solo en desarrollo)
  if (process.env.NODE_ENV === 'development') {
    console.error('Error capturado por middleware:', {
      message: err.message,
      stack: err.stack,
      url: req.url,
      method: req.method,
    });
  }

  // Errores de validación de Mongoose
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map((error) => error.message);
    return res.status(400).json({
      message: 'Datos de entrada inválidos',
      errors,
    });
  }

  // Errores de cast de Mongoose (IDs inválidos)
  if (err.name === 'CastError') {
    return res.status(400).json({
      message: 'ID con formato inválido',
    });
  }

  // Errores de duplicados de MongoDB (email ya registrado)
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    return res.status(409).json({
      message: `${field} ya está en uso`,
    });
  }

  // Errores de JWT
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      message: 'Token inválido',
    });
  }

  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({
      message: 'Token expirado',
    });
  }

  // Errores personalizados con statusCode
  if (err.statusCode) {
    return res.status(err.statusCode).json({
      message: err.message,
    });
  }

  // Error genérico del servidor
  res.status(500).json({
    message: 'Error interno del servidor',
  });
};

module.exports = errorHandler;
