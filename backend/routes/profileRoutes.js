const express = require('express');
const profileController = require('../controllers/profileController');
const { protect, adminOnly } = require('../middlewares/authMiddleware');

const router = express.Router();

router.get('/me', protect, profileController.getMyProfile);
router.post('/', protect, profileController.createProfile);
router.put('/me', protect, profileController.updateMyProfile);
router.delete('/me', protect, profileController.deleteMyProfile);
router.get('/', protect, adminOnly, profileController.getAllProfiles);

module.exports = router;
