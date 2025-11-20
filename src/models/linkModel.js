
const { mongoose } = require('../config/database');
const { Schema } = mongoose;

const linkSchema = new Schema({
  code: { type: String, required: true, unique: true, minlength: 6, maxlength: 8 },
  url: { type: String, required: true },
  clicks: { type: Number, default: 0 },
  last_clicked: { type: Date, default: null }
}, {
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
});

linkSchema.index({ code: 1 }, { unique: true });

const Link = mongoose.models.Link || mongoose.model('Link', linkSchema, 'links');

class LinkModel {

  static async create(code, url) {
    const doc = new Link({ code, url, clicks: 0 });
    const saved = await doc.save();
    return saved.toObject();
  }

  static async findAll() {
    const docs = await Link.find({}, { __v: 0 }).sort({ created_at: -1 }).lean();
    return docs;
  }

  static async findByCode(code) {
    const doc = await Link.findOne({ code }).lean();
    return doc;
  }

  static async codeExists(code) {
    const count = await Link.countDocuments({ code });
    return count > 0;
  }

  static async incrementClicks(code) {
    const updated = await Link.findOneAndUpdate(
      { code },
      { $inc: { clicks: 1 }, $set: { last_clicked: new Date() } },
      { new: true }
    ).lean();
    return updated;
  }

  static async delete(code) {
    const deleted = await Link.findOneAndDelete({ code }).lean();
    return deleted;
  }
}

module.exports = LinkModel;
