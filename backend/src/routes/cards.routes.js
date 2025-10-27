const express = require('express');

const router = express.Router();

const {
  getCards,
  createCard,
  deleteCard,
  likeCard,
  dislikeCard,
} = require('../controllers/cards.controller');

// importar validaciones
const {
  validateCreateCard,
  validateObjectId,
} = require('../middlewares/validation');

router.get('/', getCards);
router.post('/', validateCreateCard, createCard);
router.delete('/:cardId', validateObjectId, deleteCard);
router.put('/:cardId/likes', validateObjectId, likeCard);
router.delete('/:cardId/likes', validateObjectId, dislikeCard);

module.exports = router;
