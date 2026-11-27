import Text from '../models/Text'
import Progress from '../models/Progress'
import { Request, Response } from 'express'

const uploadText = async (req: Request, res: Response) => {
    const { title, rawContent, sourceType } = req.body

    if (!title || !rawContent || !sourceType) {
        res.status(400).send("Please enter the following: title, rawContent, sourceType.")
    }

    const words = rawContent.split(" ");
    const totalWords = words.length;
    const estimatedReadTime = totalWords / 225; // words / word_count

    try {
        const text = await Text.create({ user: req.user?.userID, title: title, rawContent: rawContent, sourceType: sourceType, words: words, totalWords: totalWords, estimatedReadTime: estimatedReadTime })

        await Progress.create({ user: req.user?.userID, text: text._id })
        
        res.status(201).send("Text has been uploaded.")
    } catch (error) {
        res.status(400).send("Unable to create Task.")
        console.log(error)
    }
}

const fetchUserData = async (req: Request, res: Response) => {
    const texts = await Text.find({ user: req.user?.userID }).select('title totalWords estimatedReadTime createdAt')

    res.send(texts)
}

const fetchSingleText = async (req: Request, res: Response) => {
    const id = req.params.id;
    const text = await Text.findOne({ _id: id })
    
    if (!text) {res.status(404).send("Couldn't find any text with this ID.")}
    
    res.send(text)
}

const updateText = async (req: Request, res: Response) => {
    const { title, rawContent } = req.body
    const updates: {
        title?: string
        rawContent?: string
        words?: string[]
        totalWords?: number
        estimatedReadTime?: number
    } = {}

    if (typeof title === 'string') {
        const trimmedTitle = title.trim()
        if (!trimmedTitle) {
            return res.status(400).json({ success: false, error: 'Title cannot be empty.' })
        }
        updates.title = trimmedTitle
    }

    if (typeof rawContent === 'string') {
        const words = rawContent.trim().split(/\s+/).filter(Boolean)
        if (words.length === 0) {
            return res.status(400).json({ success: false, error: 'Content cannot be empty.' })
        }
        updates.rawContent = rawContent
        updates.words = words
        updates.totalWords = words.length
        updates.estimatedReadTime = words.length / 225
    }

    if (Object.keys(updates).length === 0) {
        return res.status(400).json({ success: false, error: 'Provide a title or content to update.' })
    }

    const text = await Text.findOneAndUpdate(
        { _id: req.params.id, user: req.user?.userID },
        { $set: updates },
        { new: true, runValidators: true }
    )

    if (!text) {
        return res.status(404).json({ success: false, error: "Couldn't find any text with this ID." })
    }

    return res.status(200).json({ success: true, text })
}

const deleteText = async (req: Request, res: Response) => {
    const id = req.params.id;
    const text = await Text.deleteOne({ _id: id });

    if (!text) {res.status(404).send("Couldn't find any text with this ID.")};
    res.send(text);
}

export { uploadText, fetchUserData, fetchSingleText, updateText, deleteText }