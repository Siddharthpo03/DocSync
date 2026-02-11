const express = require('express');
const router = express.Router();
const { auth, permit } = require('../middleware/auth');
const { list, create, update, remove } = require('../controllers/medicineController');

router.get('/', auth, list);
router.post('/', auth, permit('admin'), create);
router.put('/:id', auth, permit('admin'), update);
router.delete('/:id', auth, permit('admin'), remove);

module.exports = router;
