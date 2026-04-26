export interface UserRow {
    id: string;
    name: string;
    role: string;
    username: string;
    password: string;
    driver_id: string | null;
}

export interface IUserRepository {
    findByUsername(username: string): UserRow | undefined;
}
