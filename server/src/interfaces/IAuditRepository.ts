export interface AuditRow {
    id: string;
    user_id: string;
    role: string;
    action: string;
    details: string;
    timestamp: string;
}

export interface CreateAuditDto {
    id: string;
    userId: string;
    role: string;
    action: string;
    details: string;
    timestamp: string;
}

export interface IAuditRepository {
    findAll(): AuditRow[];
    create(dto: CreateAuditDto): void;
}
