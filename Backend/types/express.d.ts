import type { JwtPayload } from 'jsonwebtoken'

export interface AuthJwtPayload extends JwtPayload {
    userID: string
}

declare global {
    namespace Express {
        interface Request {
            user?: AuthJwtPayload
        }
    }
}

declare global {
    namespace Node {
        interface Error {
            statusCode?: number
        }
    }
}