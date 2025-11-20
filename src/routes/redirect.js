const express = require('express');
const router = express.Router();
const path = require('path');
const LinkController = require('../controllers/linkController');


router.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});


router.get('/code/:code', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/stats.html'));
});


router.get('/:code', LinkController.redirect);

module.exports = router;