const express = require('express');
const router = express.Router();
const usersRouter = require('./users.route.js');
const elevenLabsRouter = require('./elevenlabs.route.js');
const logsRouter = require('./logs.route.js');

router.use('/users', usersRouter);
router.use('/elevenlabs', elevenLabsRouter);
router.use('/logs', logsRouter);

module.exports = router;