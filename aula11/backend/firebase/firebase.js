import { initializeApp, cert } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const serviceAccount = require('./key.json');
const admin = initializeApp({
    credential: cert(serviceAccount)
});

const auth = getAuth(admin);

export const checkToken = async (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1];
    try {
        console.log('Verificando token:', token);
        const decodedToken = await auth.verifyIdToken(token);
        req.user = decodedToken;
        console.log('Token verificado com sucesso:', decodedToken);
        next();
    } catch (error) {
        res.status(401).json({ message: 'Token inválido ou ausente' });
    }
}
