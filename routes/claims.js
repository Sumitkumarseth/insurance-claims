const express = require('express');
const {
  processClaim,
  getClaims,
  getClaim,
  updateClaim,
  deleteClaim,
  addNote,
  getStats
} = require('../controllers/claimsController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

// Stats route (admin only)
router.get('/stats', protect, authorize('admin'), getStats);

// Process new claim (upload FNOL)
router.post('/process', protect, upload.single('document'), processClaim);

// CRUD operations
router.route('/')
  .get(protect, getClaims);

router.route('/:id')
  .get(protect, getClaim)
  .put(protect, updateClaim)
  .delete(protect, deleteClaim);

// Add note to claim
router.post('/:id/notes', protect, addNote);

module.exports = router;
