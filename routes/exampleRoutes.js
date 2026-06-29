const express = require('express');
const router = express.Router();

// @route   GET /api/example
// @desc    Example API endpoint
// @access  Public
router.get('/', (req, res) => {
  res.status(200).json({
    message: 'Example API is working',
    timestamp: new Date().toISOString(),
  });
});

module.exports = router;
