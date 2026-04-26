import type { Request, Response, NextFunction } from 'express';
import type { AuthService } from '../services/AuthService';

/**
 * AuthController — Single Responsibility: HTTP handling for authentication.
 */
export class AuthController {
    constructor(private readonly authService: AuthService) { }

    login = (req: Request, res: Response, next: NextFunction): void => {
        try {
            const { username, password } = req.body;
            if (!username || !password) {
                res.status(400).json({ error: 'username and password are required.' });
                return;
            }
            const user = this.authService.login(username, password);
            if (!user) {
                res.status(401).json({ error: 'Invalid credentials.' });
                return;
            }
            res.json(user);
        } catch (err) { next(err); }
    };
}
