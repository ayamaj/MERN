const express = require('express');
const commandeController = require('../controllers/commandeController');
const { protect, adminOnly } = require('../middlewares/authMiddleware');

const router = express.Router();

router.post('/', protect, commandeController.createCommande);
router.get('/mes-commandes', protect, commandeController.getMesCommandes); // avant /:id
router.get('/', protect, adminOnly, commandeController.getAllCommandes);
router.get('/:id', protect, commandeController.getCommandeById);
router.put('/:id/statut', protect, adminOnly, commandeController.updateStatut);
router.delete('/:id', protect, commandeController.deleteCommande);

module.exports = router;
