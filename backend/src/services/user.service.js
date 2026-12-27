const User = require('../models/User');
const { sanitizeUser } = require('./auth.service');

async function updateProfile(userId, payload) {
  const allowedFields = {};
  if (payload.name !== undefined) allowedFields.name = payload.name;
  if (payload.jobTitle !== undefined) allowedFields.jobTitle = payload.jobTitle;
  if (payload.bio !== undefined) allowedFields.bio = payload.bio;
  if (payload.avatar !== undefined) allowedFields.avatar = payload.avatar;

  const updated = await User.findByIdAndUpdate(userId, allowedFields, {
    new: true,
    runValidators: true,
  });

  return sanitizeUser(updated);
}

async function searchUsers(query = '') {
  const trimmed = query.trim();
  const filter = trimmed
    ? {
        $or: [
          { name: { $regex: trimmed, $options: 'i' } },
          { email: { $regex: trimmed, $options: 'i' } },
        ],
      }
    : {};

  return User.find(filter)
    .select('name email avatar jobTitle')
    .limit(10);
}

module.exports = {
  updateProfile,
  searchUsers,
};
