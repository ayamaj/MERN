const express = require('express');
const produitController = require('../controllers/produitController');
const { protect, adminOnly } = require('../middlewares/authMiddleware');

const router = express.Router();

router.get('/', protect, produitController.getAllProduits);
router.get('/:id', protect, produitController.getProduitById);
router.post('/', protect, adminOnly, produitController.createProduit);
router.put('/:id', protect, adminOnly, produitController.updateProduit);
router.delete('/:id', protect, adminOnly, produitController.deleteProduit);

module.exports = router;
