// eslint-disable-next-line import/no-extraneous-dependencies
const bcrypt = require('bcryptjs');
// eslint-disable-next-line import/no-extraneous-dependencies
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const catchAsync = require('../utils/catchAsync');
const {
  UnauthorizedError,
  ValidationError,
  NotFoundError,
} = require('../utils/errors');

const JWT_SECRET = process.env.JWT_SECRET || 'tu-super-secreto-para-jwt';

const login = catchAsync(async (req, res) => {
  const { email, password } = req.body;

  // Validación de entrada
  if (!email || !password) {
    throw new ValidationError('Email y contraseña son requeridos');
  }

  // Buscar usuario por email incluyendo password
  const user = await User.findOne({ email }).select('+password');

  if (!user) {
    throw new UnauthorizedError('Email o contraseña incorrecta');
  }

  // Verificar contraseña
  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    throw new UnauthorizedError('Email o contraseña incorrecta');
  }

  // Crear JWT token con solo el _id en payload
  const token = jwt.sign({ _id: user._id }, JWT_SECRET, { expiresIn: '7d' });

  // Devolver el token
  res.status(200).json({
    message: 'Inicio de sesión exitoso',
    token,
  });
});

const getUsers = (req, res) => {
  User.find({})
    .then((users) => {
      res.status(200).json(users);
    })
    .catch((err) => {
      console.error('Error al obtener los usuarios:', err);
      res.status(500).json('Error al obtener los usuarios');
    });
};

// usuario por id
const getUserById = (req, res) => {
  User.findById(req.params.userId)
    .then((user) => {
      if (!user) {
        return res.status(404).json({ msg: 'Usuario no encontrado' });
      }
      res.status(200).json(user);
    })
    .catch((err) => {
      console.error('Error al obtener el usuario por ID:', err);
      res.status(500).json({ msg: 'Error al obtener el usuario por ID' });
    });
};
// crear nuevo usuario
const createUser = catchAsync(async (req, res) => {
  const {
    name, about, avatar, email, password,
  } = req.body;

  const newUser = await User.create({
    name,
    about,
    avatar,
    email,
    password,
  });

  // No devolver la contraseña en la respuesta
  const userResponse = newUser.toObject();
  delete userResponse.password;

  res.status(201).json(userResponse);
});

// actualizar perfil
const updateProfile = (req, res) => {
  const { name, about } = req.body;
  const userId = req.user._id;

  User.findByIdAndUpdate(
    userId,
    { name, about },
    { new: true, runValidators: true },
  )
    .orFail(new Error('Usuario no encontrado'))
    .then((user) => {
      res.status(200).json(user);
    })
    .catch((err) => {
      if (err.message === 'Usuario no encontrado') {
        return res.status(404).send({ message: err.message });
      }
      if (err.name === 'ValidationError' || err.name === 'CastError') {
        return res.status(400).send({ message: 'Datos de usuario inválidos' });
      }
      res.status(500).send({ message: 'Error en el servidor' });
    });
};

// actualizar avatar
const updateAvatar = (req, res) => {
  const { avatar } = req.body;
  const userId = req.user._id;

  User.findByIdAndUpdate(userId, { avatar }, { new: true, runValidators: true })
    .orFail(new Error('Usuario no encontrado'))
    .then((user) => {
      res.status(200).json(user);
    })
    .catch((err) => {
      if (err.message === 'Usuario no encontrado') {
        return res.status(404).send({ message: err.message });
      }
      if (err.name === 'ValidationError' || err.name === 'CastError') {
        return res.status(400).send({ message: 'URL de avatar inválida' });
      }
      res.status(500).send({ message: 'Error en el servidor' });
    });
};

// obtener datos del usuario actual
const getCurrentUser = catchAsync(async (req, res) => {
  const userId = req.user._id;

  const user = await User.findById(userId);

  if (!user) {
    throw new NotFoundError('Usuario no encontrado');
  }

  res.status(200).json(user);
});

module.exports = {
  login,
  getUsers,
  getUserById,
  createUser,
  updateProfile,
  updateAvatar,
  getCurrentUser,
};
