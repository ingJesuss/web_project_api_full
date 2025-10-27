/**
 * Esquemas de validación usando Joi y Celebrate
 *
 * ¿Por qué validar datos de entrada?
 * - Previene ataques de inyección
 * - Asegura consistencia de datos
 * - Proporciona errores específicos
 * - Evita datos corruptos en la base de datos
 */
// eslint-disable-next-line import/no-extraneous-dependencies
const { Joi, celebrate } = require('celebrate');
const validator = require('validator');

// Validación personalizada para URLs usando validator.isURL
const urlValidation = (value, helpers) => {
  if (!validator.isURL(value, { protocols: ['http', 'https'] })) {
    return helpers.error('string.uri');
  }
  return value;
};

// Esquemas de validación para autenticación
const validateRegister = celebrate({
  body: Joi.object({
    name: Joi.string().min(2).max(30).optional()
      .messages({
        'string.min': 'El nombre debe tener al menos 2 caracteres',
        'string.max': 'El nombre no puede tener más de 30 caracteres',
      }),
    about: Joi.string().min(2).max(200).optional()
      .messages({
        'string.min': 'La descripción debe tener al menos 2 caracteres',
        'string.max': 'La descripción no puede tener más de 200 caracteres',
      }),
    avatar: Joi.string().custom(urlValidation).optional().messages({
      'string.uri': 'El avatar debe ser una URL válida',
    }),
    email: Joi.string().email().required().messages({
      'string.email': 'Debe ser un email válido',
      'any.required': 'El email es requerido',
    }),
    password: Joi.string().min(6).required().messages({
      'string.min': 'La contraseña debe tener al menos 6 caracteres',
      'any.required': 'La contraseña es requerida',
    }),
  }),
});

const validateLogin = celebrate({
  body: Joi.object({
    email: Joi.string().email().required().messages({
      'string.email': 'Debe ser un email válido',
      'any.required': 'El email es requerido',
    }),
    password: Joi.string().required().messages({
      'any.required': 'La contraseña es requerida',
    }),
  }),
});

// Esquemas de validación para perfil de usuario
const validateUpdateProfile = celebrate({
  body: Joi.object({
    name: Joi.string().min(2).max(30).required()
      .messages({
        'string.min': 'El nombre debe tener al menos 2 caracteres',
        'string.max': 'El nombre no puede tener más de 30 caracteres',
        'any.required': 'El nombre es requerido',
      }),
    about: Joi.string().min(2).max(200).required()
      .messages({
        'string.min': 'La descripción debe tener al menos 2 caracteres',
        'string.max': 'La descripción no puede tener más de 200 caracteres',
        'any.required': 'La descripción es requerida',
      }),
  }),
});

const validateUpdateAvatar = celebrate({
  body: Joi.object({
    avatar: Joi.string().custom(urlValidation).required().messages({
      'string.uri': 'El avatar debe ser una URL válida',
      'any.required': 'El avatar es requerido',
    }),
  }),
});

// Esquemas de validación para cards
const validateCreateCard = celebrate({
  body: Joi.object({
    name: Joi.string().min(2).max(30).required()
      .messages({
        'string.min': 'El nombre debe tener al menos 2 caracteres',
        'string.max': 'El nombre no puede tener más de 30 caracteres',
        'any.required': 'El nombre es requerido',
      }),
    link: Joi.string().custom(urlValidation).required().messages({
      'string.uri': 'El enlace debe ser una URL válida',
      'any.required': 'El enlace es requerido',
    }),
  }),
});

// Validación para parámetros de ID (MongoDB ObjectId)
const validateObjectId = celebrate({
  params: Joi.object({
    cardId: Joi.string().hex().length(24).required()
      .messages({
        'string.hex': 'ID de card inválido',
        'string.length': 'ID de card inválido',
        'any.required': 'ID de card es requerido',
      }),
  }),
});

const validateUserId = celebrate({
  params: Joi.object({
    userId: Joi.string().hex().length(24).required()
      .messages({
        'string.hex': 'ID de usuario inválido',
        'string.length': 'ID de usuario inválido',
        'any.required': 'ID de usuario es requerido',
      }),
  }),
});

module.exports = {
  validateRegister,
  validateLogin,
  validateUpdateProfile,
  validateUpdateAvatar,
  validateCreateCard,
  validateObjectId,
  validateUserId,
};
