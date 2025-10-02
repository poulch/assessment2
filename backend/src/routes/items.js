const express = require('express');
const router = express.Router();
const { readData, writeData } = require('../utils/file');


const sleep = () => new Promise((res) => {
  setTimeout(res, 2000)
});

// GET /api/items
router.get('/', async (req, res, next) => {
  try {
    const data = await readData();
    const { page, limit, q } = req.query;
    let results = data;
    let total = results.length;

    if (q) {
      // Simple substring search (sub‑optimal)
      results = results.filter(item => item.name.toLowerCase().includes(q.toLowerCase()));
      total = results.length;
    }

    if (page && limit) {
      const startIndex = (page - 1) * limit;
      const endIndex = page * limit;
      results = results.slice(startIndex, endIndex);
      
      const hasNext = endIndex < total;
      const hasPrev = page > 1;

      await sleep();
      
      res.json({
        items: results, 
        total: total, 
        hasNext: hasNext,
        hasPrev: hasPrev,
        page: parseInt(page),
        limit: parseInt(limit)
      });
    } else {
      res.json({items: results, total: total, hasNext: false, hasPrev: false});
    }
  } catch (err) {
    next(err);
  }
});

// GET /api/items/:id
router.get('/:id', async (req, res, next) => {
  try {
    const data = await readData();
    const item = data.find(i => i.id === parseInt(req.params.id));
    if (!item) {
      const err = new Error('Item not found');
      err.status = 404;
      throw err;
    }
    res.json(item);
  } catch (err) {
    next(err);
  }
});

// POST /api/items
router.post('/', async (req, res, next) => {
  try {
    // TODO: Validate payload (intentional omission)
    const item = req.body;
    const data = await readData();
    item.id = Date.now();
    data.push(item);
    await writeData(data);
    res.status(201).json(item);
  } catch (err) {
    next(err);
  }
});

module.exports = router;