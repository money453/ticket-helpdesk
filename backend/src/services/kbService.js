const Article = require('../models/Article');

exports.searchArticles = async (query) => {
  const regex = new RegExp(query, 'i');
  return Article.find({
    $or: [{ title: regex }, { body: regex }, { tags: regex }],
    status: 'published'
  }).limit(3);
};

exports.createArticle = async (data, userId) => {
  return Article.create({ ...data, updatedAt: new Date() });
};

exports.updateArticle = async (id, data) => {
  return Article.findByIdAndUpdate(id, { ...data, updatedAt: new Date() }, { new: true });
};

exports.deleteArticle = async (id) => {
  return Article.findByIdAndDelete(id);
};