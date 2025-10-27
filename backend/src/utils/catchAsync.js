/**
 * Wrapper para funciones async que captura errores automáticamente
 *
 * ¿Por qué necesitamos esto?
 * - Evita escribir try/catch en cada controlador
 * - Pasa automáticamente errores al middleware de errores
 * - Hace el código más limpio y legible
 */

const catchAsync = (fn) => (req, res, next) => {
  // Ejecuta la función async y captura cualquier error
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = catchAsync;
