const router = require('express').Router();

// importar funciones del controlador
const {
  getUsers,
  getUserById,
  updateProfile,
  updateAvatar,
  getCurrentUser,
} = require('../controllers/users.controller');

// importar validaciones
const {
  validateUpdateProfile,
  validateUpdateAvatar,
  validateUserId,
} = require('../middlewares/validation');

router.get('/', getUsers);
router.get('/me', getCurrentUser);
router.get('/:userId', validateUserId, getUserById);
router.patch('/profile', validateUpdateProfile, updateProfile);
router.patch('/avatar', validateUpdateAvatar, updateAvatar);

module.exports = router;
