import mongoose from 'mongoose'
const { Schema } = mongoose

const textSchema = new Schema({
    user: {
        type: Schema.Types.ObjectId,
        required: true,
    },
    title: {
        type: String,
        required: true,
        trim: true, 
        maxLength: 150
    },
    rawContent: {
        type: String,
        required: true
    },
    words: {
        type: [String],
        required: true
    },
    totalWords: {
        type: Number
    },
    estimatedReadTime: {
        type: Number
    },
    sourceType: {
        type: String,
        enum: ["pasted_text", 'pdf', 'epub', 'url_scrape']
    }
}, { timestamps: true })

const Text = mongoose.model("Text", textSchema)

export default Text