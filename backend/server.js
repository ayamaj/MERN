
const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const path = require("path");

const articleRoutes = require("./routes/articleRoutes");
const userRoutes = require("./routes/userRoutes");
const aiRoutes = require("./routes/aiRoutes");
const connectDB = require("./config/db");

// Charger les variables d'environnement
dotenv.config();

// Initialiser Express
const app = express();
const PORT = process.env.PORT || 3000;
const frontendDistPath = path.join(__dirname, "..", "frontend", "dist");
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

// Routes IA
app.use("/api/ai", aiRoutes);

// Front-End React/Vite
app.use(express.static(frontendDistPath));

app.get(/^(?!\/api(?:\/|$)).*/, (req, res, next) => {
    res.sendFile(path.join(frontendDistPath, "index.html"), (err) => {
        if (err) next(err);
    });
});

// Connexion à MongoDB et démarrage du serveur
const startServer = async () => {
    try {
        await connectDB(process.env.MONGODB_URI);

        app.listen(PORT, () => {
            console.log(
                `Serveur modulaire en écoute sur http://localhost:${PORT}`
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
