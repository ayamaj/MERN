const Commande = require('../models/commandeModel');
const Produit = require('../models/produitModel');
const { messageErreur } = require('../utils/erreurs');

// Ce qu'on charge avec .populate() pour chaque commande
const populateCommande = [
    { path: 'client', select: 'name email' },
    { path: 'lignes.produit', select: 'nom reference prix' }
];

// POST /api/commandes : passer une commande
const createCommande = async (req, res) => {
    try {
        const { lignes } = req.body || {};

        if (!Array.isArray(lignes) || lignes.length === 0) {
            return res.status(400).json({
                message: 'La commande doit contenir au moins un produit'
            });
        }

        let total = 0;
        const lignesCommande = [];

        for (const ligne of lignes) {
            const quantite = Number(ligne.quantite);
            if (!Number.isInteger(quantite) || quantite < 1) {
                return res.status(400).json({ message: 'Quantité invalide' });
            }

            const produit = await Produit.findById(ligne.produit);
            if (!produit) {
                return res.status(400).json({ message: 'Produit introuvable' });
            }

            if (produit.quantite < quantite) {
                return res.status(400).json({
                    message: `Stock insuffisant pour ${produit.nom} (disponible : ${produit.quantite})`
                });
            }

            lignesCommande.push({
                produit: produit._id,
                quantite,
                prixUnitaire: produit.prix
            });
            total += quantite * produit.prix;
        }

        const commande = await Commande.create({
            client: req.user._id,
            lignes: lignesCommande,
            total
        });

        const populated = await commande.populate(populateCommande);
        return res.status(201).json(populated);
    } catch (err) {
        if (err.name === 'CastError') {
            return res.status(400).json({ message: 'Identifiant de produit invalide' });
        }

        if (err.name === 'ValidationError') {
            return res.status(400).json({ message: messageErreur(err) });
        }

        return res.status(500).json({ message: err.message });
    }
};

// GET /api/commandes/mes-commandes : commandes de l'utilisateur connecté
const getMesCommandes = async (req, res) => {
    try {
        const commandes = await Commande.find({ client: req.user._id })
            .populate(populateCommande)
            .sort({ createdAt: -1 });

        return res.status(200).json({ total: commandes.length, commandes });
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
};

// GET /api/commandes : toutes les commandes (admin)
const getAllCommandes = async (req, res) => {
    try {
        const commandes = await Commande.find()
            .populate(populateCommande)
            .sort({ createdAt: -1 });

        return res.status(200).json({ total: commandes.length, commandes });
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
};

// GET /api/commandes/:id : le propriétaire ou l'admin
const getCommandeById = async (req, res) => {
    try {
        const commande = await Commande.findById(req.params.id)
            .populate(populateCommande);

        if (!commande) {
            return res.status(404).json({ message: 'Commande introuvable' });
        }

        if (
            commande.client._id.toString() !== req.user._id.toString() &&
            req.user.role !== 'admin'
        ) {
            return res.status(403).json({
                message: "Action interdite : cette commande ne vous appartient pas"
            });
        }

        return res.status(200).json(commande);
    } catch (err) {
        if (err.name === 'CastError') {
            return res.status(400).json({ message: 'Identifiant invalide' });
        }

        return res.status(500).json({ message: err.message });
    }
};

// PUT /api/commandes/:id/statut : valider ou annuler (admin)
const updateStatut = async (req, res) => {
    try {
        const { statut } = req.body || {};
        if (!['validee', 'annulee'].includes(statut)) {
            return res.status(400).json({
                message: 'Statut invalide (validee ou annulee attendu)'
            });
        }

        const commande = await Commande.findById(req.params.id);
        if (!commande) {
            return res.status(404).json({ message: 'Commande introuvable' });
        }

        if (commande.statut !== 'en_attente') {
            return res.status(400).json({
                message: 'Seule une commande en attente peut être modifiée'
            });
        }

        if (statut === 'validee') {
            // 1. On vérifie d'abord que le stock suffit pour TOUTES les lignes
            for (const ligne of commande.lignes) {
                const produit = await Produit.findById(ligne.produit);
                if (!produit || produit.quantite < ligne.quantite) {
                    return res.status(400).json({
                        message: `Stock insuffisant pour ${produit ? produit.nom : 'un produit supprimé'}`
                    });
                }
            }

            // 2. Puis on diminue le stock ($inc avec une valeur négative)
            for (const ligne of commande.lignes) {
                await Produit.findByIdAndUpdate(ligne.produit, {
                    $inc: { quantite: -ligne.quantite }
                });
            }
        }

        commande.statut = statut;
        const updated = await commande.save();
        const populated = await updated.populate(populateCommande);
        return res.status(200).json(populated);
    } catch (err) {
        if (err.name === 'CastError') {
            return res.status(400).json({ message: 'Identifiant invalide' });
        }

        return res.status(500).json({ message: err.message });
    }
};

// DELETE /api/commandes/:id : le propriétaire ou l'admin, sauf si validée
const deleteCommande = async (req, res) => {
    try {
        const commande = await Commande.findById(req.params.id);

        if (!commande) {
            return res.status(404).json({ message: 'Commande introuvable' });
        }

        if (
            commande.client.toString() !== req.user._id.toString() &&
            req.user.role !== 'admin'
        ) {
            return res.status(403).json({
                message: "Action interdite : cette commande ne vous appartient pas"
            });
        }

        if (commande.statut === 'validee') {
            return res.status(400).json({
                message: 'Une commande validée ne peut pas être supprimée'
            });
        }

        await Commande.findByIdAndDelete(req.params.id);
        return res.status(200).json({
            message: 'Commande supprimée avec succès',
            id: req.params.id
        });
    } catch (err) {
        if (err.name === 'CastError') {
            return res.status(400).json({ message: 'Identifiant invalide' });
        }

        return res.status(500).json({ message: err.message });
    }
};

module.exports = {
    createCommande,
    getMesCommandes,
    getAllCommandes,
    getCommandeById,
    updateStatut,
    deleteCommande
};
