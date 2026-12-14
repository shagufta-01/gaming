const mongoose = require('mongoose');

const notificationTokenSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  token: { type: String, required: true }
});

module.exports = mongoose.model('NotificationToken', notificationTokenSchema);
