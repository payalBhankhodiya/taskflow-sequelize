import express from 'express';
import { verifyToken } from '../middleware/authMiddleware.js'

const router = express.Router();

// This route is protected by the verifyToken middleware
router.get('/protected', verifyToken, (req, res) => {
  res.status(200).json({ message: "Access granted to protected data!" });
});

export default router;
