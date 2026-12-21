const Produit = require('../models/produitModel');
const Fournisseur = require('../models/fournisseurModel');
const Commande = require('../models/commandeModel');
const { messageErreur } = require('../utils/erreurs');

// Vérifie que tous les ids de fournisseurs existent vraiment en base
const fournisseursExistent = async (fournisseurs) => {
    if (!Array.isArray(fournisseurs)) return false;
    const total = await Fournisseur.countDocuments({ _id: { $in: fournisseurs } });
    return total === fournisseurs.length;
};

const getAllProduits = async (req, res) => {
    try {
        const produits = await Produit.find()
            .populate('fournisseurs', 'nom email telephone')
            .sort({ nom: 1 });

        return res.status(200).json({
            total: produits.length,
            produits
        });
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
};

const getProduitById = async (req, res) => {
    try {
        const produit = await Produit.findById(req.params.id)
            .populate('fournisseurs', 'nom email telephone');

        if (!produit) {
            return res.status(404).json({ message: 'Produit introuvable' });
        }

        return res.status(200).json(produit);
    } catch (err) {
        if (err.name === 'CastError') {
            return res.status(400).json({ message: 'Identifiant invalide' });
        }

        return res.status(500).json({ message: err.message });
    }
};

const createProduit = async (req, res) => {
    try {
        const { nom, reference, categorie, prix, quantite, seuilAlerte, fournisseurs = [] } = req.body || {};

        if (!(await fournisseursExistent(fournisseurs))) {
            return res.status(400).json({ message: 'Un ou plusieurs fournisseurs sont introuvables' });
        }

        const produit = await Produit.create({
            nom, reference, categorie, prix, quantite, seuilAlerte, fournisseurs
        });

        const populated = await produit.populate('fournisseurs', 'nom email telephone');
        return res.status(201).json(populated);
    } catch (err) {
        if (err.name === 'ValidationError' || err.name === 'CastError') {
            return res.status(400).json({ message: messageErreur(err) });
        }

        if (err.code === 11000) {
            return res.status(409).json({ message: 'Cette référence existe déjà' });
        }

        return res.status(500).json({ message: err.message });
    }
};

const updateProduit = async (req, res) => {
    try {
        const { nom, reference, categorie, prix, quantite, seuilAlerte, fournisseurs } = req.body || {};

        if (fournisseurs !== undefined && !(await fournisseursExistent(fournisseurs))) {
            return res.status(400).json({ message: 'Un ou plusieurs fournisseurs sont introuvables' });
        }

        const produit = await Produit.findByIdAndUpdate(
            req.params.id,
            { nom, reference, categorie, prix, quantite, seuilAlerte, fournisseurs },
            { returnDocument: 'after', runValidators: true }
        ).populate('fournisseurs', 'nom email telephone');

        if (!produit) {
            return res.status(404).json({ message: 'Produit introuvable' });
        }

        return res.status(200).json(produit);
    } catch (err) {
        if (err.name === 'ValidationError' || err.name === 'CastError') {
            return res.status(400).json({ message: messageErreur(err) });
        }

        if (err.code === 11000) {
            return res.status(409).json({ message: 'Cette référence existe déjà' });
        }

        return res.status(500).json({ message: err.message });
    }
};

const deleteProduit = async (req, res) => {
    try {
        const produit = await Produit.findById(req.params.id);

        if (!produit) {
            return res.status(404).json({ message: 'Produit introuvable' });
        }

        // On bloque si le produit figure dans au moins une commande
        const commande = await Commande.findOne({ 'lignes.produit': req.params.id });
        if (commande) {
            return res.status(400).json({
                message: 'Impossible de supprimer un produit présent dans des commandes'
            });
        }

        await Produit.findByIdAndDelete(req.params.id);
        return res.status(200).json({
            message: 'Produit supprimé avec succès',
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
    getAllProduits,
    getProduitById,
    createProduit,
    updateProduit,
    deleteProduit
};
