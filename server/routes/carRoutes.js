const express = require('express');
const router = express.Router();
const { getAllActiveCars } = require('../models/carModel');

router.get('/', async (_req, res, next) => {
  try {
    const cars = await getAllActiveCars();
    res.json({ cars });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
