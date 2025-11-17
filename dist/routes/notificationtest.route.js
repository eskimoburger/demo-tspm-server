"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const database_1 = require("../config/database");
const Notification_1 = require("../entities/Notification");
const router = (0, express_1.Router)();
// Create notification (simple version)
router.post('/', async (req, res) => {
    try {
        const { id_noti, request, username, statename } = req.body;
        const notificationRepo = database_1.AppDataSource.getRepository(Notification_1.Notification);
        const notification = notificationRepo.create({
            description: request,
            state_name: statename,
            username_teacher: username,
            // Note: id_noti is auto-generated, not from request body
            id_teacher: 0 // Default value, should be updated based on business logic
        });
        const result = await notificationRepo.save(notification);
        res.send(result);
    }
    catch (error) {
        console.error('Create notification error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});
// Get notifications by teacher username
router.get('/project/:username', async (req, res) => {
    try {
        const { username } = req.params;
        const notificationRepo = database_1.AppDataSource.getRepository(Notification_1.Notification);
        const results = await notificationRepo.find({
            where: { username_teacher: username }
        });
        res.send(results);
    }
    catch (error) {
        console.error('Get notifications error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});
exports.default = router;
//# sourceMappingURL=notificationtest.route.js.map