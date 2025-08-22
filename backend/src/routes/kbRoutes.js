const express = require('express');
const router = express.Router();
const kbController = require('../controllers/kbController');
const authMiddleware = require('../middlewares/authMiddleware');

router.get('/', kbController.search);
router.post('/', authMiddleware, kbController.create);
router.put('/:id', authMiddleware, kbController.update);
router.delete('/:id', authMiddleware, kbController.delete);

module.exports = router;