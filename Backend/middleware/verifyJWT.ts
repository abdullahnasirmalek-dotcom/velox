import jwt from 'jsonwebtoken'
import type { Request, Response, NextFunction } from 'express'
import type { AuthJwtPayload } from '../types/express'

function getJwtSecret(): string {
    const secret = process.env.JWT_SECRET_KEY

    if (!secret) {
        throw new Error('JWT_SECRET_KEY is not configured.')
    }

    return secret
}

const JWT_SECRET_KEY = getJwtSecret()

function getTokenFromRequest(req: Request) {
    const cookieToken = req.cookies?.token
    if (cookieToken) return cookieToken

    const authHeader = req.headers.authorization || ''
    if (authHeader.startsWith('Bearer ')) {
        return authHeader.slice(7)
    }

    return null
}

async function verifyJWT(req: Request, res: Response, next: NextFunction) {
    const token = getTokenFromRequest(req)

    if (!token) {
        return res.status(401).send("Unauthorized: No token provided.")
    }

    try {
        const payload = jwt.verify(token, JWT_SECRET_KEY)
        if (typeof payload === 'string') {
            return res.status(401).send("Unauthorized: Invalid token payload.")
        }

        req.user = payload as AuthJwtPayload
    } catch (error) {
        return res.status(401).send("Unauthorized: Invalid or expired token.")
    }
    
    next()
}

export default verifyJWT