const { Schema, model } = require('mongoose');
// eslint-disable-next-line import/no-extraneous-dependencies
const validator = require('validator');
// eslint-disable-next-line import/no-extraneous-dependencies
const bcrypt = require('bcryptjs');

const UserSchema = new Schema({
  name: {
    type: String,
    minlength: 2,
    maxlength: 30,
    default: 'Jacques Cousteau',
  },
  about: {
    type: String,
    minlength: 2,
    maxlength: 30,
    default: 'Explorador',
  },
  avatar: {
    type: String,
    default:
      'https://practicum-content.s3.us-west-1.amazonaws.com/resources/moved_avatar_1604080799.jpg',
    validate: {
      validator: validator.isURL,
      message: 'Debe ser una URL válida',
    },
  },
  email: {
    type: String,
    required: [true, 'Es email es obligatorio'],
    unique: true,
    validate: {
      validator: validator.isEmail,
      message: 'Formato de email invalido',
    },
  },
  password: {
    type: String,
    required: [true, 'La contraseña es obligatoria'],
    minlength: [8, 'debes ingresar minimo 8 caracteres'],
    select: false,
  },
});

// Middleware para hashear password antes de guardar
UserSchema.pre('save', async function hashPassword(next) {
  // Solo hashear si el password fue modificado
  if (!this.isModified('password')) return next();

  try {
    const saltRounds = 10;
    this.password = await bcrypt.hash(this.password, saltRounds);
    next();
  } catch (error) {
    next(error);
  }
});

const User = model('User', UserSchema);
module.exports = User;
