import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'polytech_mern_s8_secret_2026';

export function protect(req, res, next) {
  const authorization = req.headers.authorization;
  const token = authorization?.startsWith('Bearer ')
    ? authorization.slice('Bearer '.length).trim()
    : '';

  if (!token) {
    return res.status(401).json({ message: 'Acces refuse : jeton JWT manquant.' });
  }

  try {
    req.user = jwt.verify(token, JWT_SECRET);
    return next();
  } catch {
    return res.status(401).json({ message: 'Jeton JWT invalide ou expire.' });
  }
}
