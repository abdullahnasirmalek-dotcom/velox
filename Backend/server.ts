import 'dotenv/config'
import express from 'express'
const app = express()
const PORT = process.env.PORT || 3000;
import authRouter from './routes/authRoutes'
import textRouter from './routes/textRoutes'
import progressRouter from './routes/progressRoutes'
import dashboardRouter from './routes/dashboardRoutes'
import connectDB from './utils/connectDB'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import errorHandler from './middleware/errorHandler'

app.use(cookieParser());
app.use(express.json());
app.use(cors({
    origin: process.env.FRONTEND_ORIGIN,
    credentials: true
}));

app.get('/', (req, res) => {
    res.send("Hello, World!");
})

app.use('/api/auth/', authRouter);
app.use('/api/text/', textRouter);
app.use('/api/progress/', progressRouter);
app.use('/api/dashboard/', dashboardRouter);
app.use(errorHandler);

async function startServer() {
    try {
        await connectDB();
        app.listen(PORT, () => {
            console.log(`Server is running on http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error("Unable to connect to database:", error);
        process.exitCode = 1;
    }
}

if (require.main === module) {
    startServer();
}

export default app;