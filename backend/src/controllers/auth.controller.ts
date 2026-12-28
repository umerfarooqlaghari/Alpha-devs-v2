import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import prisma from '../lib/prisma';
import { AuthRequest, signToken } from '../middleware/auth.middleware';

const IS_PRODUCTION = process.env.NODE_ENV === 'production';
const MIN_PASSWORD_LENGTH = 12;
const MAX_PASSWORD_BYTES = 72; // bcrypt ignores anything after this

const setSessionCookie = (res: Response, token: string): void => {
    res.cookie('token', token, {
        httpOnly: true,
        secure: IS_PRODUCTION,
        sameSite: 'lax', // Use 'strict' or 'lax' depending on cross-site needs. 'lax' is usually safe for navigation.
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });
};

export const register = async (req: Request, res: Response): Promise<void> => {
    try {
        const { email, password, name } = req.body;

        if (!email || !password) {
            res.status(400).json({ message: 'Email and password are required' });
            return;
        }

        const existingUser = await prisma.user.findUnique({
            where: { email },
        });

        if (existingUser) {
            res.status(400).json({ message: 'User already exists' });
            return;
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await prisma.user.create({
            data: {
                email,
                password: hashedPassword,
                name,
                role: 'USER', // Default role
            },
            select: {
                id: true,
                email: true,
                name: true,
                role: true,
            },
        });

        res.status(201).json({ message: 'User created successfully', user });
    } catch (error) {
        console.error('Register error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const login = async (req: Request, res: Response): Promise<void> => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            res.status(400).json({ message: 'Email and password are required' });
            return;
        }

        const user = await prisma.user.findUnique({
            where: { email },
        });

        if (!user || !user.password) {
            res.status(401).json({ message: 'Invalid credentials' });
            return;
        }

        const isValidPassword = await bcrypt.compare(password, user.password);

        if (!isValidPassword) {
            res.status(401).json({ message: 'Invalid credentials' });
            return;
        }

        // Role check for admin login - enforcing strictly in controller if needed,
        // but usually middleware handles protection. However, if this is SPECIFICALLY admin login:
        // if (user.role !== 'ADMIN' && user.role !== 'SUPER_ADMIN') {
        //   return res.status(403).json({ message: 'Access denied' });
        // }

        setSessionCookie(res, signToken(user));

        res.json({
            message: 'Login successful',
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
                role: user.role,
            },
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const logout = (req: Request, res: Response) => {
    res.clearCookie('token');
    res.json({ message: 'Logged out successfully' });
};

export const changePassword = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const { currentPassword, newPassword } = req.body ?? {};

        if (typeof currentPassword !== 'string' || typeof newPassword !== 'string') {
            res.status(400).json({ message: 'Current and new password are required' });
            return;
        }
        if (newPassword.length < MIN_PASSWORD_LENGTH) {
            res.status(400).json({ message: `Use at least ${MIN_PASSWORD_LENGTH} characters` });
            return;
        }
        if (Buffer.byteLength(newPassword) > MAX_PASSWORD_BYTES) {
            res.status(400).json({ message: 'That password is too long' });
            return;
        }
        if (newPassword === currentPassword) {
            res.status(400).json({ message: 'Choose a password you are not using now' });
            return;
        }

        const user = await prisma.user.findUnique({ where: { id: req.user!.userId } });
        // 400, not 401: the sign-in itself is fine.
        if (!user || !(await bcrypt.compare(currentPassword, user.password))) {
            res.status(400).json({ message: 'Your current password is not right' });
            return;
        }

        // Older passwords can be longer than bcrypt reads, so a different text can still be the same password.
        if (await bcrypt.compare(newPassword, user.password)) {
            res.status(400).json({ message: 'Choose a password you are not using now' });
            return;
        }

        const password = await bcrypt.hash(newPassword, 12);
        // Only if nobody changed it since the check above.
        const { count } = await prisma.user.updateMany({
            where: { id: user.id, password: user.password },
            data: { password },
        });
        if (count === 0) {
            res.status(409).json({ message: 'The password was just changed somewhere else. Sign in again.' });
            return;
        }

        // Every other sign-in stops working now; this one carries on.
        setSessionCookie(res, signToken({ ...user, password }));
        res.json({ message: 'Password changed' });
    } catch (error) {
        console.error('Change password error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const me = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = (req as any).user?.userId;

        if (!userId) {
            res.status(401).json({ message: 'Not authenticated' });
            return;
        }

        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: {
                id: true,
                email: true,
                name: true,
                role: true,
            }
        });

        if (!user) {
            res.status(404).json({ message: 'User not found' });
            return;
        }

        res.json({ user });

    } catch (error) {
        console.error('Me error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
}
