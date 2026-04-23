const express = require('express');
const axios = require('axios');
const auth = require('../middleware/auth');
const Prediction = require('../models/Prediction');
const { upload } = require('../helpers/cloudinary');
const router = express.Router();

// Upload image and predict
router.post('/upload', auth, upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Please upload an image' });
    }

    const imageUrl = req.file.path;
    const mlServiceUrl = process.env.ML_SERVICE_URL || 'http://localhost:8000';

    // Call ML Service
    try {
      const mlResponse = await axios.post(`${mlServiceUrl}/predict`, {
        image_url: imageUrl
      });

      const { result, confidence } = mlResponse.data;

      // Save to MongoDB
      const prediction = new Prediction({
        userId: req.userId,
        imageUrl,
        result,
        confidence
      });
      await prediction.save();

      res.status(201).json(prediction);
    } catch (mlErr) {
      console.error('ML Service Error:', mlErr.message);
      res.status(502).json({ message: 'ML Service is currently unavailable' });
    }
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user prediction history
router.get('/history', auth, async (req, res) => {
  try {
    const history = await Prediction.find({ userId: req.userId }).sort({ createdAt: -1 });
    res.json(history);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
