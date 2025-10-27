// eslint-disable-next-line import/no-extraneous-dependencies
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'tu-super-secreto-para-jwt';

module.exports = function authenticateToken(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res
      .status(403)
      .json({ message: 'Acceso denegado. Token requerido' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload; // agregar payload (contiene _id)
    return next();
  } catch (err) {
    return res.status(403).json({ message: 'Acceso denegado. Token inválido' });
  }
};
