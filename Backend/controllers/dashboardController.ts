import { Request, Response, NextFunction } from "express";

import User from '../models/User'
import Text from '../models/Text'
import Progress from '../models/Progress'

async function getOverview(req: Request, res: Response, next: NextFunction) {
    try {
        const userID = req.user?.userID;

        const user = await User.findById(userID).select('-password')

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            })
        }

        const texts = await Text.find({ user: userID }).sort({ createdAt: -1 })

        interface ProgressRecords {
            wordsRead?: number
            timeSpentSeconds?: number
            isCompleted?: boolean
        }

        const progressRecords: ProgressRecords[] = await Progress.find({ user: userID }).populate('text')

        const totalWordsProcessed = progressRecords.reduce((acc: number, curr: ProgressRecords) => acc + (curr.wordsRead || 0), 0);

        const totalSeconds = progressRecords.reduce((acc: number, curr: ProgressRecords) => acc + (curr.timeSpentSeconds || 0), 0)
        const hoursSaved = (totalSeconds / 3600).toFixed(1);

        const completedWorksCount = progressRecords.filter(p => p.isCompleted).length;

        res.status(200).json({
            success: true,
            user: {
                username: user.username,
                email: user.email,
                streakDays: user.streakDays,
                peakWPM: user.peakWPM,
                defaultWPM: user.defaultWPM,
                fontSize: user.fontSize,
                orpColor: user.orpColor,
                memberSince: user.createdAt
            },
            stats: {
                totalWordsProcessed,
                hoursSaved,
                completedWorksCount,
                streak: user.streakDays
            },
            library: texts,
            progress: progressRecords
        })
    } catch (err) {
        next(err)
    }
}

async function updatePreferences(req: Request, res: Response) {
    const { defaultWPM, orpColor } = req.body;

    const user = await User.findOne({ _id: req.user?.userID })
    if (!user) {
        return res.status(404).json({
            success: false,
            message: "User not found."
        })
    }

    user.defaultWPM = defaultWPM;
    user.orpColor = orpColor;

    await user.save()

    res.status(200).json({
        success: true,
        message: "User has been updated.",
        user: {
            defaultWPM: user.defaultWPM,
            orpColor: user.orpColor
        }
    })
}

export { getOverview, updatePreferences }