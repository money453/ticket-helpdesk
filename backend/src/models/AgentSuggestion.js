const mongoose = require('mongoose');

const agentSuggestionSchema = new mongoose.Schema({
  ticketId: { type: mongoose.Schema.Types.ObjectId, ref: 'Ticket', required: true },
  predictedCategory: { type: String, enum: ['billing', 'tech', 'shipping', 'other'] },
  articleIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Article' }],
  draftReply: String,
  confidence: Number,
  autoClosed: { type: Boolean, default: false },
  modelInfo: {
    provider: String,
    model: String,
    promptVersion: String,
    latencyMs: Number
  },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('AgentSuggestion', agentSuggestionSchema);