const Ticket = require('../models/Ticket');
const AgentSuggestion = require('../models/AgentSuggestion');
const AuditLog = require('../models/AuditLog');
const Config = require('../models/Config');
const kbService = require('./kbService');
const { v4: uuidv4 } = require('uuid');

const classifyStub = (text) => {
  const lowerText = text.toLowerCase();
  if (lowerText.includes('refund') || lowerText.includes('invoice')) {
    return { predictedCategory: 'billing', confidence: 0.9 };
  }
  if (lowerText.includes('error') || lowerText.includes('bug') || lowerText.includes('stack')) {
    return { predictedCategory: 'tech', confidence: 0.85 };
  }
  if (lowerText.includes('delivery') || lowerText.includes('shipment')) {
    return { predictedCategory: 'shipping', confidence: 0.88 };
  }
  return { predictedCategory: 'other', confidence: 0.7 };
};

const draftStub = (text, articles) => {
  const citations = articles.map((a, i) => `[${i + 1}] ${a.title}`);
  return {
    draftReply: `Based on your issue: "${text.slice(0, 50)}...", here is a suggested response:\n${articles.map((a, i) => `${i + 1}. ${a.body.slice(0, 100)}...`).join('\n')}`,
    citations: articles.map(a => a._id)
  };
};

exports.triageTicket = async (ticketId, traceId) => {
  const ticket = await Ticket.findById(ticketId);
  const config = await Config.findOne() || { autoCloseEnabled: true, confidenceThreshold: 0.78 };

  // Step 1: Classify
  const { predictedCategory, confidence } = classifyStub(ticket.description);
  await AuditLog.create({
    ticketId,
    traceId,
    actor: 'system',
    action: 'AGENT_CLASSIFIED',
    meta: { predictedCategory, confidence }
  });

  // Step 2: Retrieve KB articles
  const keywords = ticket.description.split(' ').slice(0, 5).join(' ');
  const articles = await kbService.searchArticles(keywords);
  await AuditLog.create({
    ticketId,
    traceId,
    actor: 'system',
    action: 'KB_RETRIEVED',
    meta: { articleIds: articles.map(a => a._id) }
  });

  // Step 3: Draft reply
  const { draftReply, citations } = draftStub(ticket.description, articles);
  await AuditLog.create({
    ticketId,
    traceId,
    actor: 'system',
    action: 'DRAFT_GENERATED',
    meta: { draftReply }
  });

  // Step 4: Decision
  const suggestion = await AgentSuggestion.create({
    ticketId,
    predictedCategory,
    articleIds: citations,
    draftReply,
    confidence,
    autoClosed: config.autoCloseEnabled && confidence >= config.confidenceThreshold,
    modelInfo: { provider: 'stub', model: 'stub-model', promptVersion: '1.0', latencyMs: 100 }
  });

  ticket.agentSuggestionId = suggestion._id;
  if (config.autoCloseEnabled && confidence >= config.confidenceThreshold) {
    ticket.status = 'resolved';
    await AuditLog.create({
      ticketId,
      traceId,
      actor: 'system',
      action: 'AUTO_CLOSED',
      meta: { confidence }
    });
  } else {
    ticket.status = 'waiting_human';
    await AuditLog.create({
      ticketId,
      traceId,
      actor: 'system',
      action: 'ASSIGNED_TO_HUMAN',
      meta: {}
    });
  }
  await ticket.save();
};s