import 'dotenv/config';
import express, { Express, Request, Response } from 'express';
import cors from 'cors';
import connectDB from './config/db';
import authRoutes from './routes/authRoutes';
import carRoutes from './routes/carRoutes';
import bookingRoutes from './routes/bookingRoutes';
import chatRoutes from "./routes/chatRoutes";

// Add this line with your other routes


// Load environment variables (handled by import 'dotenv/config')

// Connect to MongoDB
connectDB();

const app: Express = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/cars', carRoutes);
app.use('/api/bookings', bookingRoutes);
app.use("/api/chat", chatRoutes);

// Health check route
app.get('/api/health', (req: Request, res: Response) => {
  res.json({ message: 'CarStock API is running!', status: 'healthy' });
});

// Error handling middleware
app.use((err: any, req: Request, res: Response, next: any) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong!' });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚗 CarStock Server running on port ${PORT}`);
});

export default app;
