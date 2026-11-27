const Progress = require('../models/Progress')
const Text = require('../models/Text')
const User = require('../models/User')
import { Request, Response } from 'express'

async function getTextProgress (req: Request, res: Response) {
    const textID = req.params.id;
    const userID = req.user?.userID;

    let progress = await Progress.findOne({ user: userID, text: textID }).select("currentIndex completionPercentage")
    if (!progress) {
        progress = await Progress.create({ user: userID, text: textID })
    }

    res.status(200).send(progress);
}

async function updateTextProgress (req: Request, res: Response)  {
    const textID = req.params.id;
    const userID = req.user?.userID;
    const { currentIndex, wpmUsed } = req.body;

    let progress = await Progress.findOne({ user: userID, text: textID })
    if (!progress) {
        progress = await Progress.create({ user: userID, text: textID })
    }

    const text = await Text.findById(textID).select('totalWords')
    const totalWords = text?.totalWords || 0
    const safeIndex = Number.isInteger(Number(currentIndex))
        ? Math.max(0, Number(currentIndex))
        : 0
    const clampedIndex = totalWords ? Math.min(safeIndex, totalWords - 1) : safeIndex
    const completionPercentage = totalWords
        ? Math.round((clampedIndex / totalWords) * 100)
        : 0

    progress.currentIndex = clampedIndex
    progress.completionPercentage = Math.min(100, completionPercentage)
    progress.wordsRead = clampedIndex
    progress.isCompleted = totalWords > 0 && clampedIndex >= totalWords - 1
    progress.lastReadAt = new Date()
    if (Number.isFinite(Number(wpmUsed))) {
        const usedWPM = Math.max(1, Number(wpmUsed))
        progress.wpmUsed = usedWPM
        await User.findByIdAndUpdate(
            userID,
            { $max: { peakWPM: usedWPM } }
        )
    }
    await progress.save();

    res.status(200).send(progress)
}

async function getAllProgress (req: Request, res: Response) {
    const userID = req.user?.userID;

    const progresses = await Progress.find({ user: userID })

    res.status(200).send(progresses)
}

async function deleteProgress (req: Request, res: Response) {
    const progressID = req.params.id;
    const userID = req.user?.userID;

    try {
        await Progress.deleteOne({ user: userID, _id: progressID })
        res.send("Progress has been deleted.")
    } catch (error) {
        console.log("Unable to delete progress:", error)
    }
}

export { getTextProgress, updateTextProgress, getAllProgress, deleteProgress };