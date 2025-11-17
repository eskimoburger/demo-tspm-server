import { Router, Request, Response } from 'express';
import { AppDataSource } from '../config/database';
import { Notification } from '../entities/Notification';

const router = Router();

// Create notification (simple version)
router.post('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const { id_noti, request, username, statename } = req.body;

    const notificationRepo = AppDataSource.getRepository(Notification);
    const notification = notificationRepo.create({
      description: request,
      state_name: statename,
      username_teacher: username,
      // Note: id_noti is auto-generated, not from request body
      id_teacher: 0 // Default value, should be updated based on business logic
    });

    const result = await notificationRepo.save(notification);
    res.send(result);
  } catch (error) {
    console.error('Create notification error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get notifications by teacher username
router.get('/project/:username', async (req: Request, res: Response): Promise<void> => {
  try {
    const { username } = req.params;

    const notificationRepo = AppDataSource.getRepository(Notification);
    const results = await notificationRepo.find({
      where: { username_teacher: username }
    });

    res.send(results);
  } catch (error) {
    console.error('Get notifications error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
