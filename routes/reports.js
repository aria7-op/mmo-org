import express from "express";

const router = express.Router();

// Basic reports routes - add your actual routes here
router.get('/', (req, res) => {
  res.json({ message: 'Reports endpoint' });
});

export default router;