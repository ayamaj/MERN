
const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const mongoose = require("mongoose");

const articleRoutes = require("./routes/articleRoutes");
const userRoutes = require("./routes/userRoutes");
const aiRoutes = require("./routes/aiRoutes");
const profileRoutes = require("./routes/profileRoutes");
const fournisseurRoutes = require("./routes/fournisseurRoutes");
const produitRoutes = require("./routes/produitRoutes");
const commandeRoutes = require("./routes/commandeRoutes");
const connectDB = require("./config/db");

// Charger les variables d'environnement
dotenv.config();

// Initialiser Express
const app = express();
const PORT = process.env.PORT || 3000;
const allowedOrigins = (process.env.CORS_ORIGINS || "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

// Middleware global
app.use(cors({ origin: allowedOrigins }));
app.use(express.json());

// Routes Articles
app.use("/api/articles", articleRoutes);

// Routes Users
app.use("/api/users", userRoutes);

// Routes Profils
app.use("/api/profiles", profileRoutes);

// Routes Stock
app.use("/api/fournisseurs", fournisseurRoutes);
app.use("/api/produits", produitRoutes);
app.use("/api/commandes", commandeRoutes);

// Routes IA
app.use("/api/ai", aiRoutes);

app.get("/api/health", (_req, res) => {
    const databaseReadyState = mongoose.connection.readyState;
    const databaseStatus = [
        "disconnected",
        "connected",
        "connecting",
        "disconnecting"
    ][databaseReadyState] || "unknown";
    const databaseConnected = databaseStatus === "connected";

    res.status(databaseConnected ? 200 : 503).json({
        status: databaseConnected ? "ok" : "unavailable",
        database: {
            status: databaseStatus,
            readyState: databaseReadyState
        },
        uptimeSeconds: Math.floor(process.uptime())
    });
});

app.get("/", (_req, res) => {
    res.status(200).json({ message: "API MERN opérationnelle" });
});

// Connexion à MongoDB et démarrage du serveur
const startServer = async () => {
    try {
        await connectDB(process.env.MONGODB_URI);

        app.listen(PORT, () => {
            console.log(
                `Serveur modulaire en écoute sur le port ${PORT}`
            );
        });
    } catch (err) {
        console.error(
            "Erreur lors du démarrage du serveur :",
            err.message
        );
        process.exit(1);
    }
};

startServer();
