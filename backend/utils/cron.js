const cron = require('node-cron');
const { Op } = require('sequelize');
const User = require('../models/User');

// Deactivate users whose accountExpiry has passed (run daily at midnight)
cron.schedule('0 0 * * *', async () => {
  try {
    const now = new Date();
    const deactivated = await User.update(
      { isActive: false },
      { where: { role: { [Op.ne]: 'admin' }, accountExpiry: { [Op.and]: [{ [Op.ne]: null }, { [Op.lt]: now }] } }
  });
    if (deactivated[0] > 0) {
      console.log(`Cron: Deactivated ${deactivated[0]} expired account(s)`);
    }
  } catch (err) {
    console.error('Cron: account expiry check failed', err);
  }
});
