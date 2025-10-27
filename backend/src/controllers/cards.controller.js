const Card = require('../models/Card');
const catchAsync = require('../utils/catchAsync');

const getCards = catchAsync(async (req, res) => {
  const cards = await Card.find({});
  res.status(200).json(cards);
});

// crear nueva tarjeta
const createCard = catchAsync(async (req, res) => {
  const { name, link } = req.body;
  const owner = req.user._id;

  const newCard = await Card.create({ name, link, owner });
  res.status(201).json(newCard);
});

// eliminar card
const deleteCard = (req, res) => {
  const { cardId } = req.params;
  const userId = req.user._id;

  Card.findById(cardId)
    .orFail(new Error('Card no encontrada'))
    .then((card) => {
      // Verificar que el usuario es el propietario de la tarjeta
      if (card.owner.toString() !== userId.toString()) {
        return res.status(403).json({
          message: 'No tienes permisos para eliminar esta tarjeta',
        });
      }

      return card.deleteOne().then(() => {
        res.status(200).json({ message: 'Tarjeta eliminada correctamente' });
      });
    })
    .catch((err) => {
      if (err.message === 'Card no encontrada') {
        return res.status(404).send({ message: 'Tarjeta no encontrada' });
      }
      if (err.name === 'CastError') {
        return res
          .status(400)
          .send({ message: 'ID de tarjeta con formato inválido' });
      }
      res.status(500).send({ message: 'Error en el servidor' });
    });
};

// like card
const likeCard = (req, res) => {
  const { cardId } = req.params;
  const userId = req.user._id;

  Card.findByIdAndUpdate(
    cardId,
    { $addToSet: { likes: userId } }, // Agrega el ID del usuario al array de likes
    { new: true },
  )
    .orFail(new Error('Tarjeta no encontrada'))
    .then((card) => {
      res.status(200).json(card);
    })
    .catch((err) => {
      if (err.message === 'Tarjeta no encontrada') {
        return res.status(404).send({ message: err.message });
      }
      if (err.name === 'CastError') {
        return res.status(400).send({ message: 'ID de tarjeta inválido' });
      }
      res.status(500).send({ message: 'Error en el servidor' });
    });
};

// dislike card
const dislikeCard = (req, res) => {
  const { cardId } = req.params;
  const userId = req.user._id;

  Card.findByIdAndUpdate(
    cardId,
    { $pull: { likes: userId } }, // Elimina el ID del usuario del array de likes
    { new: true },
  )
    .orFail(new Error('Tarjeta no encontrada'))
    .then((card) => {
      res.status(200).json(card);
    })
    .catch((err) => {
      if (err.message === 'Tarjeta no encontrada') {
        return res.status(404).send({ message: err.message });
      }
      if (err.name === 'CastError') {
        return res.status(400).send({ message: 'ID de tarjeta inválido' });
      }
      res.status(500).send({ message: 'Error en el servidor' });
    });
};

module.exports = {
  getCards,
  createCard,
  deleteCard,
  likeCard,
  dislikeCard,
};
