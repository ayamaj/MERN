const Profile = require('../models/profileModel');
const { messageErreur } = require('../utils/erreurs');

// GET /api/profiles/me : profil de l'utilisateur connecté
const getMyProfile = async (req, res) => {
    try {
        const profile = await Profile.findOne({ user: req.user._id })
            .populate('user', 'name email role');

        if (!profile) {
            return res.status(404).json({ message: 'Profil introuvable' });
        }

        return res.status(200).json(profile);
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
};

// POST /api/profiles : créer son profil
const createProfile = async (req, res) => {
    try {
        const exists = await Profile.findOne({ user: req.user._id });
        if (exists) {
            return res.status(409).json({ message: 'Vous avez déjà un profil' });
        }

        const { phone, address, position } = req.body || {};
        const profile = await Profile.create({
            user: req.user._id,
            phone,
            address,
            position: position || undefined // "" -> valeur par défaut du modèle
        });

        const populated = await profile.populate('user', 'name email role');
        return res.status(201).json(populated);
    } catch (err) {
        if (err.name === 'ValidationError') {
            return res.status(400).json({ message: messageErreur(err) });
        }

        return res.status(500).json({ message: err.message });
    }
};

// PUT /api/profiles/me : modifier son profil
const updateMyProfile = async (req, res) => {
    try {
        const profile = await Profile.findOne({ user: req.user._id });

        if (!profile) {
            return res.status(404).json({ message: 'Profil introuvable' });
        }

        const { phone, address, position } = req.body || {};
        if (phone !== undefined) profile.phone = phone;
        if (address !== undefined) profile.address = address;
        if (position !== undefined) profile.position = position || 'Gestionnaire de stock';

        const updated = await profile.save();
        const populated = await updated.populate('user', 'name email role');
        return res.status(200).json(populated);
    } catch (err) {
        if (err.name === 'ValidationError') {
            return res.status(400).json({ message: messageErreur(err) });
        }

        return res.status(500).json({ message: err.message });
    }
};

// DELETE /api/profiles/me : supprimer son profil
const deleteMyProfile = async (req, res) => {
    try {
        const profile = await Profile.findOneAndDelete({ user: req.user._id });

        if (!profile) {
            return res.status(404).json({ message: 'Profil introuvable' });
        }

        return res.status(200).json({ message: 'Profil supprimé avec succès' });
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
};

// GET /api/profiles : tous les profils (admin)
const getAllProfiles = async (req, res) => {
    try {
        const profiles = await Profile.find().populate('user', 'name email role');
        return res.status(200).json(profiles);
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
};

module.exports = {
    getMyProfile,
    createProfile,
    updateMyProfile,
    deleteMyProfile,
    getAllProfiles
};
