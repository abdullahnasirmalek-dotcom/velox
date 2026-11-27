const bcrypt = require('bcrypt')
const User = require('../models/User')
const jwt = require('jsonwebtoken')
const JWT_SECRET = process.env.JWT_SECRET_KEY
const isProduction = process.env.NODE_ENV === 'production'
import { Request, Response } from "express"

const getTokenFromRequest = (req: Request) => {
    const cookieToken = req.cookies?.token
    if (cookieToken) return cookieToken

    const authHeader = req.headers.authorization || ''
    if (authHeader.startsWith('Bearer ')) {
        return authHeader.slice(7)
    }

    return null
}

const register = async (req: Request, res: Response) => {
    const { username, email, password } = req.body

    if (!username || !email || !password) {
        return res.status(400).json({
            message: 'Name, email, and password are all necessary.'
        }); // bad request
    }

    if (await User.findOne({ username: username, email: email })) {
        return res.status(400).send("The user already exists.")
    }

    const hashedPwd = await bcrypt.hash(password, 10)

    try {
        await User.create({ username: username, email: email, password: hashedPwd })
        return res.status(201).send("User created successfully.");
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Error creating user."
        });
    }
}

const login = async (req: Request, res: Response) => {
    const { email, password } = req.body

    const user = await User.findOne({ email: email })
    if (!user) {
        return res.status(400).send("User not found.")
    }

    const isMatch = await bcrypt.compare(password, user.password)
    if (!isMatch) {
        return res.status(400).send("Invalid credentials.")
    }

    const jwtToken = jwt.sign({ userID: user._id, username: user.username }, JWT_SECRET, { expiresIn: "7d" })

    res.cookie('token', jwtToken, {
        maxAge: 7 * 24 * 60 * 60 * 1000,
        httpOnly: true,
        secure: isProduction,
        sameSite: 'lax',
        path: '/'
    })

    res.status(200).send({ accessToken: jwtToken })
}

const verify = async (req: Request, res: Response) => {
    const token = getTokenFromRequest(req)

    if (!token) return res.status(401).send('No token found.')

    try {
        jwt.verify(token, JWT_SECRET)
        return res.status(200).send('Token verified.')
    } catch (error) {
        return res.status(401).send("Token is not valid.")
    }

}

const logout = async (req: Request, res: Response) => {
    res.clearCookie('token', {
        httpOnly: true,
        secure: isProduction,
        sameSite: 'lax',
        path: '/'
    })
    res.status(200).send({ success: true, message: 'Signed out.' })
}

export { register, login, verify, logout }