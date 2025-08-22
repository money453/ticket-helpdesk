const express = require('express');
const router = express.Router();
const auditController = require('../controllers/auditController');
const authMiddleware = require('../middlewares/authMiddleware');

router.get('/:ticketId', authMiddleware, auditController.getAuditLogs);

module.exports = router;