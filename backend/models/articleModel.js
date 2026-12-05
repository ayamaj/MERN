const mongoose = require('mongoose');

const articleSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true
    },
    content: {
      type: String,
      required: [true, 'Content is required']
    },
    category: {
      type: String,
      trim: true,
      default: 'Cybersecurite'
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Author (authorId) is required']
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Article', articleSchema);