const multer = require('multer');
const path = require('path');

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  const ext = (path.extname(file.originalname) || '').toLowerCase();
  const ok = ['.csv'].includes(ext) || /text\/csv|application\/csv|text\/plain/.test(file.mimetype);
  if (ok) cb(null, true);
  else cb(new Error('Only CSV files allowed'));
};

const uploadCsv = multer({ storage, fileFilter, limits: { fileSize: 5 * 1024 * 1024 } });

module.exports = uploadCsv;
