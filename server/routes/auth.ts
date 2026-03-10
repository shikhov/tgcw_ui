import express, { Router, Request, Response } from 'express';
import jwt from 'jsonwebtoken';

const router = Router();

router.post('/login', async (req: Request, res: Response) => {
    const { username, password } = req.body;

    const validUsername = process.env.AUTH_USERNAME;
    const validPassword = process.env.AUTH_PASSWORD;

    if (!validUsername || !validPassword) {
        return res.status(500).json({ message: 'Server auth configuration missing' });
    }

    if (username === validUsername && password === validPassword) {
        const token = jwt.sign(
            { username },
            process.env.JWT_SECRET || 'default_secret',
            { expiresIn: '9999h' }
        );
        return res.json({ token });
    }

    return res.status(401).json({ message: 'Invalid credentials' });
});

router.get('/check', (req: Request, res: Response) => {
    // If middleware passed, token is valid
    res.json({ valid: true, user: req.user });
});

export const authRouter = router;
