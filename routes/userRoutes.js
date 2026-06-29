const express = require('express');
const User = require('../models/User');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// @route   GET /api/users
// @desc    Get all users
// @access  Public
router.get('/', async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.status(200).json({
      success: true,
      count: users.length,
      data: users,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/users/:id
// @desc    Get single user by ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   PUT /api/users/:id
// @desc    Update user profile
// @access  Private
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    // Ensure user can only update their own profile
    if (req.userId !== req.params.id) {
      return res.status(403).json({ message: 'Not authorized to update this user' });
    }

    const { name, bio, skills, lookingFor, location, profileImage } = req.body;

    const user = await User.findByIdAndUpdate(
      req.params.id,
      {
        name,
        bio,
        skills,
        lookingFor,
        location,
        profileImage,
      },
      { new: true, runValidators: true }
    ).select('-password');

    res.status(200).json({
      message: 'User updated successfully',
      data: user,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/users/search/skills
// @desc    Search users by skills
// @access  Public
router.get('/search/skills', async (req, res) => {
  try {
    const { skill } = req.query;
    if (!skill) {
      return res.status(400).json({ message: 'Please provide a skill to search' });
    }

    const users = await User.find({
      skills: { $regex: skill, $options: 'i' },
    }).select('-password');

    res.status(200).json({
      success: true,
      count: users.length,
      data: users,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;