const express = require('express');
const router = express.Router();
const ticketController = require('../controllers/ticketController');
const authMiddleware = require('../middlewares/authMiddleware');

router.post('/', authMiddleware, ticketController.create);
router.get('/', authMiddleware, ticketController.getAll);
router.get('/:id', authMiddleware, ticketController.getById);
router.post('/:id/reply', authMiddleware, ticketController.reply);
router.post('/:id/assign', authMiddleware, ticketController.assign);

module.exports = router;