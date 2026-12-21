const express = require('express');
const { protect } = require('../middlewares/authMiddleware');
const {
    genererBrouillon,
    resumerArticle
} = require('../services/geminiService');

const router = express.Router();

router.post('/draft', protect, async (req, res) => {
    const { titre, ton } = req.body || {};

    if (typeof titre !== 'string' || titre.trim().length < 3) {
        return res.status(400).json({
            message: 'Titre requis (3 caracteres min).'
        });
    }

    try {
        const brouillon = await genererBrouillon(titre.trim(), ton);
        return res.status(200).json({ brouillon });
    } catch (err) {
        console.error('Erreur lors de la generation Gemini :', err.message);
        return res.status(502).json({
            message: 'Erreur lors de la generation Gemini.'
        });
    }
});

router.post('/summarize', protect, async (req, res) => {
    const { titre, contenu } = req.body || {};

    if (typeof contenu !== 'string' || contenu.trim().length < 30) {
        return res.status(400).json({
            message: 'Contenu trop court pour un resume.'
        });
    }

    try {
        const synthese = await resumerArticle(
            typeof titre === 'string' && titre.trim() ? titre.trim() : 'Article MERN',
            contenu.trim()
        );
        return res.status(200).json(synthese);
    } catch (err) {
        console.error('Erreur lors de la synthese Gemini :', err.message);
        return res.status(502).json({
            message: 'Erreur lors de la synthese Gemini.'
        });
    }
});

module.exports = router;
