import type { Request, Response, NextFunction } from 'express';

/**
 * Centralised error handler middleware.
 * Single Responsibility: convert thrown errors to HTTP responses.
 */
export function errorHandler(
    err: unknown,
    _req: Request,
    res: Response,
    _next: NextFunction,
): void {
    console.error('[ERROR]', err);
    const message = err instanceof Error ? err.message : 'Internal server error.';
    res.status(500).json({ error: message });
}
