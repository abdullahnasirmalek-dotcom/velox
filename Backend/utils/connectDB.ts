import mongoose from 'mongoose'

export default async function connectDB(): Promise<void> {
    const mongoURI = process.env.MONGO_URI

    if (!mongoURI) {
        throw new Error('MONGO_URI is not configured.')
    }

    await mongoose.connect(mongoURI)
}