const express = require('express');
const router = express.Router();
const LinkController = require('../controllers/linkController');

router.post('/links', LinkController.create);
router.get('/links', LinkController.list);
router.get('/links/:code', LinkController.getOne);
router.delete('/links/:code', LinkController.delete);

module.exports = router;