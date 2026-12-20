const express = require('express');
const fournisseurController = require('../controllers/fournisseurController');
const { protect, adminOnly } = require('../middlewares/authMiddleware');

const router = express.Router();

router.get('/', protect, fournisseurController.getAllFournisseurs);
router.get('/:id', protect, fournisseurController.getFournisseurById);
router.post('/', protect, adminOnly, fournisseurController.createFournisseur);
router.put('/:id', protect, adminOnly, fournisseurController.updateFournisseur);
router.delete('/:id', protect, adminOnly, fournisseurController.deleteFournisseur);

module.exports = router;
