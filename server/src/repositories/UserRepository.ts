import type { Database } from 'better-sqlite3';
import type { IUserRepository, UserRow } from '../interfaces/IUserRepository';

/**
 * UserRepository — Single Responsibility: all SQL operations for users.
 */
export class UserRepository implements IUserRepository {
    constructor(private readonly db: Database) { }

    findByUsername(username: string): UserRow | undefined {
        return this.db.prepare(
            'SELECT * FROM users WHERE username = ?'
        ).get(username) as UserRow | undefined;
    }
}
