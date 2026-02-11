const express = require('express');
const router = express.Router();
const { auth, permit } = require('../middleware/auth');
const { listForUser, create, approve } = require('../controllers/certificateController');

router.get('/my', auth, listForUser);
router.post('/', auth, permit('doctor'), create);
router.put('/:id/approve', auth, permit('doctor'), approve);

module.exports = router;
