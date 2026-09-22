export const standardResponse = (res, statusCode, data, message = '') => {
    res.status(statusCode).json({
        success: true,
        data,
        message,
        timestamp: new Date().toISOString()
    });
};

export const errorResponse = (res, statusCode, message, errors = null) => {
    res.status(statusCode).json({
        success: false,
        error: message,
        details: errors,
        timestamp: new Date().toISOString()
    });
};

// --- Structured Application Error Classes ---
// Each class carries a default HTTP status code so services never need
// to manually set `.statusCode` on a generic Error object.

export class AppError extends Error {
    constructor(statusCode, message, details = null) {
        super(message);
        this.name = 'AppError';
        this.statusCode = statusCode;
        this.details = details;
    }
}

export class ValidationError extends AppError {
    constructor(message = 'Validation failed', details = null) {
        super(400, message, details);
        this.name = 'ValidationError';
    }
}

export class AuthenticationError extends AppError {
    constructor(message = 'Authentication required') {
        super(401, message);
        this.name = 'AuthenticationError';
    }
}

export class AuthorizationError extends AppError {
    constructor(message = 'You do not have permission to perform this action') {
        super(403, message);
        this.name = 'AuthorizationError';
    }
}

export class NotFoundError extends AppError {
    constructor(resource = 'Resource') {
        super(404, `${resource} not found`);
        this.name = 'NotFoundError';
    }
}

export class ConflictError extends AppError {
    constructor(message = 'Resource already exists') {
        super(409, message);
        this.name = 'ConflictError';
    }
}

export class RateLimitError extends AppError {
    constructor(message = 'Too many requests. Please try again later.') {
        super(429, message);
        this.name = 'RateLimitError';
    }
}
