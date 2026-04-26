import type { IUserRepository } from '../interfaces/IUserRepository';

interface LoginResult {
    id: string;
    name: string;
    role: string;
    driverId?: string;
}

/**
 * AuthService — Single Responsibility: authentication business logic.
 */
export class AuthService {
    constructor(private readonly userRepo: IUserRepository) { }

    login(username: string, password: string): LoginResult | null {
        const user = this.userRepo.findByUsername(username.trim().toLowerCase());
        if (!user || user.password !== password) {
            return null;
        }
        return {
            id: user.id,
            name: user.name,
            role: user.role,
            ...(user.driver_id ? { driverId: user.driver_id } : {}),
        };
    }
}
