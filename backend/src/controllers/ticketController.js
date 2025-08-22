const ticketService = require('../services/ticketService');

exports.create = async (req, res) => {
  try {
    const ticket = await ticketService.createTicket(req.body, req.user.id);
    res.status(201).json(ticket);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.getAll = async (req, res) => {
  try {
    const tickets = await ticketService.getTickets(req.query, req.user.id, req.user.role);
    res.status(200).json(tickets);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

exports.getById = async (req, res) => {
  try {
    const ticket = await ticketService.getTicketById(req.params.id);
    res.status(200).json(ticket);
  } catch (error) {
    res.status(404).json({ error: 'Ticket not found' });
  }
};

exports.reply = async (req, res) => {
  try {
    if (req.user.role !== 'agent') return res.status(403).json({ error: 'Forbidden' });
    const ticket = await ticketService.replyToTicket(req.params.id, req.body.reply, req.user.id);
    res.status(200).json(ticket);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.assign = async (req, res) => {
  try {
    if (!['admin', 'agent'].includes(req.user.role)) return res.status(403).json({ error: 'Forbidden' });
    const ticket = await ticketService.assignTicket(req.params.id, req.body.assigneeId);
    res.status(200).json(ticket);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};