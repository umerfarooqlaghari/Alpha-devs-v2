import { Request, Response, NextFunction } from 'express';
import { createHmac } from 'crypto';
import jwt from 'jsonwebtoken';
import prisma from '../lib/prisma';
import { JWT_SECRET } from './jwt-secret';

export interface AuthRequest extends Request {
    user?: {
        userId: string;
        role: string;
    };
}

/** Ties a sign-in to the password it was made with, so changing the password ends every older sign-in. */
const passwordStamp = (passwordHash: string): string =>
    createHmac('sha256', JWT_SECRET).update(passwordHash).digest('hex').slice(0, 32);

export const signToken = (user: { id: string; role: string; password: string }): string =>
    jwt.sign({ userId: user.id, role: user.role, stamp: passwordStamp(user.password) }, JWT_SECRET, { expiresIn: '7d' });

export const authenticate = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    let token = req.cookies?.token;

    // Also check Authorization header
    if (!token && req.headers.authorization?.startsWith('Bearer ')) {
        token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
        res.status(401).json({ message: 'Authentication required' });
        return;
    }

    let decoded: { userId: string; stamp?: string };
    try {
        decoded = jwt.verify(token, JWT_SECRET) as { userId: string; stamp?: string };
    } catch (error) {
        res.status(401).json({ message: 'Invalid token' });
        return;
    }

    try {
        const user = await prisma.user.findUnique({
            where: { id: decoded.userId },
            select: { id: true, role: true, password: true },
        });
        if (!user || decoded.stamp !== passwordStamp(user.password)) {
            res.status(401).json({ message: 'Invalid token' });
            return;
        }
        req.user = { userId: user.id, role: user.role };
    } catch (error) {
        console.error('Authentication error:', error);
        res.status(500).json({ message: 'Internal server error' });
        return;
    }
    next();
};

export const authorize = (roles: string[]) => {
    return (req: AuthRequest, res: Response, next: NextFunction): void => {
        if (!req.user || !roles.includes(req.user.role)) {
            res.status(403).json({ message: 'Access denied: Insufficient permissions' });
            return;
        }
        next();
    };
};

/** For every route that changes site content. Being signed in is not enough: anyone can register a USER account. */
export const requireAdmin = [authenticate, authorize(['ADMIN', 'SUPER_ADMIN'])];
