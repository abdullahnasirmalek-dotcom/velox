import type { Request, Response, NextFunction } from "express";

interface HttpError extends Error {
    statusCode?: number;
    errors?: Record<string, { message?: string }>;
}

const errorHandler = (err: HttpError, req: Request, res: Response, next: NextFunction) => {
    console.error(`[Error] ${err.message}`, err.stack);

    // Default to 500 internal server error
    let statusCode = err.statusCode || 500;
    let message = err.message || 'Internal Server Error';

    // Handle Mongoose / MongoDB validation errors if you are using them
    if (err.name === 'ValidationError') {
        statusCode = 400;
        message = Object.values(err.errors || {})
            .map(val => val.message || 'Validation failed')
            .join(', ');
    }

    // Handle JWT specific errors (just in case they slip through the middleware)
    if (err.name === 'JsonWebTokenError') {
        statusCode = 403;
        message = 'Invalid token signature.';
    }

    if (err.name === 'TokenExpiredError') {
        statusCode = 403;
        message = 'Token has expired.';
    }

    res.status(statusCode).json({
        success: false,
        status: statusCode,
        error: message,
        // Include stack trace only if you are in development mode
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    });
};

export default errorHandler;