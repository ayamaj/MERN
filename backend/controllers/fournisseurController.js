const Fournisseur = require('../models/fournisseurModel');
const Produit = require('../models/produitModel');
const { messageErreur } = require('../utils/erreurs');

const getAllFournisseurs = async (req, res) => {
    try {
        const fournisseurs = await Fournisseur.find().sort({ nom: 1 });
        return res.status(200).json(fournisseurs);
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
};

// Renvoie le fournisseur + la liste de ses produits (côté inverse du N:N)
const getFournisseurById = async (req, res) => {
    try {
        const fournisseur = await Fournisseur.findById(req.params.id);

        if (!fournisseur) {
            return res.status(404).json({ message: 'Fournisseur introuvable' });
        }

        const produits = await Produit.find({ fournisseurs: fournisseur._id })
            .select('nom reference quantite');

        return res.status(200).json({ fournisseur, produits });
    } catch (err) {
        if (err.name === 'CastError') {
            return res.status(400).json({ message: 'Identifiant invalide' });
        }

        return res.status(500).json({ message: err.message });
    }
};

const createFournisseur = async (req, res) => {
    try {
        const { nom, email, telephone, adresse } = req.body || {};
        const fournisseur = await Fournisseur.create({ nom, email, telephone, adresse });
        return res.status(201).json(fournisseur);
    } catch (err) {
        if (err.name === 'ValidationError') {
            return res.status(400).json({ message: messageErreur(err) });
        }

        return res.status(500).json({ message: err.message });
    }
};

const updateFournisseur = async (req, res) => {
    try {
        const { nom, email, telephone, adresse } = req.body || {};
        const fournisseur = await Fournisseur.findByIdAndUpdate(
            req.params.id,
            { nom, email, telephone, adresse },
            { returnDocument: 'after', runValidators: true }
        );

        if (!fournisseur) {
            return res.status(404).json({ message: 'Fournisseur introuvable' });
        }

        return res.status(200).json(fournisseur);
    } catch (err) {
        if (err.name === 'CastError') {
            return res.status(400).json({ message: 'Identifiant invalide' });
        }

        if (err.name === 'ValidationError') {
            return res.status(400).json({ message: messageErreur(err) });
        }

        return res.status(500).json({ message: err.message });
    }
};

const deleteFournisseur = async (req, res) => {
    try {
        const fournisseur = await Fournisseur.findById(req.params.id);

        if (!fournisseur) {
            return res.status(404).json({ message: 'Fournisseur introuvable' });
        }

        // Même logique que deleteUser : on bloque si des produits l'utilisent
        const produit = await Produit.findOne({ fournisseurs: req.params.id });
        if (produit) {
            return res.status(400).json({
                message: 'Impossible de supprimer un fournisseur lié à des produits'
            });
        }

        await Fournisseur.findByIdAndDelete(req.params.id);
        return res.status(200).json({
            message: 'Fournisseur supprimé avec succès',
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
    getAllFournisseurs,
    getFournisseurById,
    createFournisseur,
    updateFournisseur,
    deleteFournisseur
};
