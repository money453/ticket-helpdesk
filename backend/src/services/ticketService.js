const Ticket = require('../models/Ticket');
const agentService = require('./agentService');
const AuditLog = require('../models/AuditLog');
const { v4: uuidv4 } = require('uuid');

exports.createTicket = async (data, userId) => {
  const ticket = await Ticket.create({ ...data, createdBy: userId, status: 'open' });
  const traceId = uuidv4();
  await AuditLog.create({
    ticketId: ticket._id,
    traceId,
    actor: 'user',
    action: 'TICKET_CREATED',
    meta: { title: data.title }
  });
  await agentService.triageTicket(ticket._id, traceId);
  return ticket;
};

exports.getTickets = async (filters, userId, role) => {
  const query = role === 'user' ? { createdBy: userId } : {};
  if (filters.status) query.status = filters.status;
  return Ticket.find(query).populate('createdBy assignee');
};

exports.getTicketById = async (id) => {
  return Ticket.findById(id).populate('createdBy assignee agentSuggestionId');
};

exports.replyToTicket = async (ticketId, reply, userId) => {
  const ticket = await Ticket.findById(ticketId);
  ticket.status = 'resolved';
  ticket.updatedAt = new Date();
  await ticket.save();
  const traceId = uuidv4();
  await AuditLog.create({
    ticketId,
    traceId,
    actor: 'agent',
    action: 'REPLY_SENT',
    meta: { reply }
  });
  return ticket;
};

exports.assignTicket = async (ticketId, assigneeId) => {
  const ticket = await Ticket.findByIdAndUpdate(
    ticketId,
    { assignee: assigneeId, status: 'waiting_human', updatedAt: new Date() },
    { new: true }
  );
  const traceId = uuidv4();
  await AuditLog.create({
    ticketId,
    traceId,
    actor: 'agent',
    action: 'ASSIGNED_TO_HUMAN',
    meta: { assigneeId }
  });
  return ticket;
};