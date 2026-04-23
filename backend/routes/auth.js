const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const mongoose = require('mongoose');
const router = express.Router();

router.post('/register', async (req, res) => {
  console.log('DEBUG: Registration attempt for:', req.body.email);
  console.log('DEBUG: DB Connection State:', mongoose.connection.readyState);
  
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      console.log('DEBUG: Missing email or password');
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      console.log('DEBUG: User already exists');
      return res.status(400).json({ message: 'User already exists' });
    }

    console.log('DEBUG: Creating new user object');
    const user = new User({ email, password });
    
    console.log('DEBUG: Attempting to save user...');
    await user.save();
    
    console.log('DEBUG: User saved successfully');
    res.status(201).json({ message: 'User registered successfully' });
  } catch (err) {
    console.error('DETAILED REGISTRATION ERROR:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

router.post('/login', async (req, res) => {
  console.log('DEBUG: Login attempt for:', req.body.email);
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    
    if (!user) {
      console.log('DEBUG: User not found');
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    console.log('DEBUG: User found, comparing password...');
    const isMatch = await user.comparePassword(password);
    
    if (!isMatch) {
      console.log('DEBUG: Password mismatch');
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    console.log('DEBUG: Password match, generating token');
    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET || 'your_super_secret_jwt_key',
      { expiresIn: '24h' }
    );
    
    res.json({ token, userId: user._id });
  } catch (err) {
    console.error('DETAILED LOGIN ERROR:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
