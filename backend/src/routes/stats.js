const express = require('express');
const router = express.Router();
const { readData, getFileModificationTime } = require('../utils/file');

// Simple cache for stats data, can be replaced with Redis or other cache
let statsCache = {
  data: null,
  fileModTime: null,
  lastCalculated: null
};

// GET /api/stats
router.get('/', async (req, res, next) => {
  try {
    const currentModTime = await getFileModificationTime();
    
    // Check if cache is valid
    if (statsCache.data && 
        statsCache.fileModTime === currentModTime && 
        statsCache.lastCalculated) {
      
      console.log('Returning cached stats');
      return res.json({
        stats: statsCache.data,
        hasBeenCalculated: false
      });
    }
    
    // Cache is invalid or doesn't exist, recalculate
    console.log('Calculating fresh stats');
    const items = await readData();
    const stats = {
      total: items.length,
      averagePrice: items.reduce((acc, cur) => acc + cur.price, 0) / items.length
    };
    
    // Update cache
    statsCache = {
      data: stats,
      fileModTime: currentModTime,
      lastCalculated: new Date()
    };
    
    res.json({
      stats,
      hasBeenCalculated: true
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;