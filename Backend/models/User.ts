import mongoose from 'mongoose'

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: [true, "Email address is required."],
        unique: true,
        trim: true,
        match: [emailRegex, "Please provide a valid email address."]
    },
    peakWPM: {
        type: Number,
        default: 0
    },
    streakDays: {
        type: Number,
        default: 0
    },
    password: {
        type: String,
        required: true,
        minLength: [8, "Password should be atleast 8 characters long."]
    },
    defaultWPM: {
        type: Number,
        default: 300
    },
    fontSize: {
        type: Number,
        default: 20
    },
    orpColor: {
        type: String,
        default: "#E5E3E3"
    }
}, {timestamps: true})

const User = mongoose.model("User", userSchema)

export default User