import 'reflect-metadata';
import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import path from 'path';
import * as dotenv from 'dotenv';
import { initializeDatabase } from './config/database';
import evokeRoutes from './routes/upload.route';
import userRoute from './routes/User';
import studentRoute from './routes/UserDetail';
import allstudentRoute from './routes/AllStudent';
import allteacherRoute from './routes/Allteacher';
import projectRoute from './routes/Project';
import notificationRoute from './routes/Notification';
import testRoute from './routes/test.route';
import finalRoute from './routes/finalProject';
import finalTeacherRoute from './routes/finalTeacher';
import finalCourseRoute from './routes/finalCourseTeacher';
import finalProfileRoute from './routes/finalProfile';
import finalFetchRoute from './routes/finalFetchAll';

// Load environment variables
dotenv.config();

// Global base directory
(global as any).__basedir = __dirname;

const app: Application = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static file serving
app.use(express.static(path.join(__dirname, '../public/uploads/')));
app.use(express.static('../public/uploads/'));

// Register routes
evokeRoutes(app);
app.use('/user', userRoute);
app.use('/student', studentRoute);
app.use('/allstudent', allstudentRoute);
app.use('/allteacher', allteacherRoute);
app.use('/project', projectRoute);
app.use('/notification', notificationRoute);
app.use('/students', testRoute);
app.use('/final-project', finalRoute);
app.use('/final-teacher', finalTeacherRoute);
app.use('/final-course', finalCourseRoute);
app.use('/final-profile', finalProfileRoute);
app.use('/final-fetch', finalFetchRoute);

// Health check endpoint
app.get('/', (req: Request, res: Response) => {
  res.json({
    message: 'TSPM Server API',
    version: '2.0.0',
    status: 'running'
  });
});

// Initialize database and start server
const PORT = process.env.PORT || 3001;

const startServer = async () => {
  try {
    // Initialize database connection
    await initializeDatabase();

    // Start Express server
    app.listen(PORT, () => {
      console.log('🚀 Server running on port ' + PORT);
      console.log('📁 Upload directory:', path.join(__dirname, '../public/uploads/'));
      console.log('🔗 Environment:', process.env.NODE_ENV || 'development');
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

export default app;
