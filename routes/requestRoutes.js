const express = require('express');
const Request = require('../models/Request');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// @route   POST /api/requests
// @desc    Create a new skill swap request
// @access  Private
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { to, skillOffering, skillRequesting, message, scheduledDate } = req.body;

    const newRequest = new Request({
      from: req.userId,
      to,
      skillOffering,
      skillRequesting,
      message,
      scheduledDate,
    });

    await newRequest.save();

    // Populate user details
    await newRequest.populate(['from', 'to']);

    res.status(201).json({
      message: 'Request created successfully',
      data: newRequest,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/requests
// @desc    Get all requests for the logged-in user
// @access  Private
router.get('/', authMiddleware, async (req, res) => {
  try {
    const requests = await Request.find({
      $or: [{ from: req.userId }, { to: req.userId }],
    }).populate(['from', 'to']);

    res.status(200).json({
      success: true,
      count: requests.length,
      data: requests,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/requests/:id
// @desc    Get a specific request
// @access  Private
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const request = await Request.findById(req.params.id).populate(['from', 'to']);

    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }

    res.status(200).json({
      success: true,
      data: request,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   PUT /api/requests/:id
// @desc    Update request status (accept/reject/complete)
// @access  Private
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const { status, rating } = req.body;

    const request = await Request.findById(req.params.id);

    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }

    // Check authorization
    if (request.to.toString() !== req.userId && request.from.toString() !== req.userId) {
      return res.status(403).json({ message: 'Not authorized to update this request' });
    }

    request.status = status || request.status;

    // Add rating if provided
    if (rating) {
      if (req.userId === request.from.toString()) {
        request.rating.fromRating = rating;
      } else {
        request.rating.toRating = rating;
      }
    }

    await request.save();
    await request.populate(['from', 'to']);

    res.status(200).json({
      message: 'Request updated successfully',
      data: request,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   DELETE /api/requests/:id
// @desc    Delete a request
// @access  Private
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const request = await Request.findById(req.params.id);

    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }

    // Check authorization
    if (request.from.toString() !== req.userId) {
      return res.status(403).json({ message: 'Not authorized to delete this request' });
    }

    await Request.findByIdAndRemove(req.params.id);

    res.status(200).json({ message: 'Request deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;