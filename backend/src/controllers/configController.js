const Config = require('../models/Config');

exports.getConfig = async (req, res) => {
  try {
    const config = await Config.findOne() || { autoCloseEnabled: true, confidenceThreshold: 0.78, slaHours: 24 };
    res.status(200).json(config);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

exports.updateConfig = async (req, res) => {
  try {
    if (req.user.role !== 'admin') return res.status(403).json({ error: 'Forbidden' });
    const config = await Config.findOneAndUpdate({}, req.body, { upsert: true, new: true });
    res.status(200).json(config);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};