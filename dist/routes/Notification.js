"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const database_1 = require("../config/database");
const Notification_1 = require("../entities/Notification");
const CourseNotification_1 = require("../entities/CourseNotification");
const router = (0, express_1.Router)();
// Create notification
router.post('/', async (req, res) => {
    try {
        const { description, state_name, id_teacher, project_name_eng } = req.body;
        const notificationRepo = database_1.AppDataSource.getRepository(Notification_1.Notification);
        const notification = notificationRepo.create({
            description,
            state_name,
            id_teacher,
            project_name_eng
        });
        const result = await notificationRepo.save(notification);
        console.log('Notification Complete!!');
        res.send(result);
    }
    catch (error) {
        console.error('Create notification error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});
// Create notification with project ID
router.post('/id', async (req, res) => {
    try {
        const { description, state_name, id_teacher, idProject } = req.body;
        const notificationRepo = database_1.AppDataSource.getRepository(Notification_1.Notification);
        const notification = notificationRepo.create({
            description,
            state_name,
            id_teacher,
            id_project: idProject
        });
        const result = await notificationRepo.save(notification);
        console.log('Notification Complete!!');
        res.send(result);
    }
    catch (error) {
        console.error('Create notification with ID error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});
// Get notifications with project details for a teacher (using project_name_eng)
router.get('/project/:id', async (req, res) => {
    try {
        const { id } = req.params;
        // Complex JOIN query using QueryBuilder
        const results = await database_1.AppDataSource
            .getRepository(Notification_1.Notification)
            .createQueryBuilder('notification')
            .innerJoinAndSelect('teachers', 'teachers', 'notification.id_teacher = teachers.id')
            .innerJoinAndSelect('test_data_project', 'test_data_project', 'notification.project_name_eng = test_data_project.project_name_eng')
            .where('notification.id_teacher = :id', { id })
            .getRawMany();
        const notification = results.map((result) => {
            const date = new Date(result.notification_notification_date).toLocaleString();
            return {
                description: result.notification_description,
                state_name: result.notification_state_name,
                time: date,
                project_name_eng: result.notification_project_name_eng,
                id: result.teachers_id,
                id_noti: result.notification_id_noti,
                name: result.teachers_name,
                id_project: result.test_data_project_id,
                project_name_th: result.test_data_project_project_name_th,
            };
        });
        res.send({ results: notification });
    }
    catch (error) {
        console.error('Get project notifications error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});
// Get notifications with project details for a teacher (using id_project)
router.get('/projecttest/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const results = await database_1.AppDataSource
            .getRepository(Notification_1.Notification)
            .createQueryBuilder('notification')
            .innerJoin('test_data_project', 'test_data_project', 'notification.id_project = test_data_project.id')
            .select([
            'notification.state_name as state_name',
            'notification.id_noti as id_noti',
            'notification.description as description',
            'notification.id_teacher as id_teacher',
            'notification.id_project as id_project',
            'test_data_project.project_name_eng as project_name_eng',
            "DATE_FORMAT(notification.notification_date, '%d-%c-%Y %T') as time"
        ])
            .where('notification.id_teacher = :id', { id })
            .orderBy('notification.notification_date', 'DESC')
            .getRawMany();
        res.send(results);
    }
    catch (error) {
        console.error('Get project test notifications error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});
// Get project members
router.get('/getproject/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const results = await database_1.AppDataSource
            .getRepository('test_project')
            .createQueryBuilder('test_project')
            .innerJoin('test_students', 'test_students', 'test_project.members = test_students.student_id')
            .select([
            'test_project.members as id',
            "CONCAT(test_students.prefix_th, ' ', test_students.student_name_th, ' ', test_students.student_lastname_th) as name"
        ])
            .where('test_project.id_project = :id', { id })
            .getRawMany();
        const members = results.map((r) => ({
            id: r.id,
            name: r.name
        }));
        res.send({ members });
    }
    catch (error) {
        console.error('Get project members error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});
// Delete notification
router.delete('/project/:username', async (req, res) => {
    try {
        const { username } = req.params;
        const notificationRepo = database_1.AppDataSource.getRepository(Notification_1.Notification);
        await notificationRepo.delete({ id_noti: parseInt(username) });
        res.send({ message: 'Delete Complete!!!' });
    }
    catch (error) {
        console.error('Delete notification error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});
// Create student notification (not used with current entities)
router.post('/student', async (req, res) => {
    try {
        const { description, state_name, id_teacher, project_name_eng } = req.body;
        // Note: notification_student table entity doesn't exist in provided entities
        // This would need to be created if needed
        const query = `INSERT INTO notification_student (description,state_name,id_teacher,project_name_eng) VALUES (?,?,?,?)`;
        await database_1.AppDataSource.query(query, [description, state_name, id_teacher, project_name_eng]);
        console.log('Notification Complete!!');
        res.send({ message: 'Notification created' });
    }
    catch (error) {
        console.error('Create student notification error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});
// Get all course teacher notifications
router.get('/course-teacher/', async (req, res) => {
    try {
        const results = await database_1.AppDataSource
            .getRepository(CourseNotification_1.CourseNotification)
            .createQueryBuilder('course_notification')
            .select([
            'course_notification.state_name as state_name',
            'course_notification.id_noti as id_noti',
            'course_notification.description as description',
            'course_notification.id_project as id_project',
            "DATE_FORMAT(course_notification.notification_date, '%d-%c-%Y %T') as time"
        ])
            .orderBy('course_notification.notification_date', 'DESC')
            .getRawMany();
        res.send(results);
    }
    catch (error) {
        console.error('Get course teacher notifications error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});
// Create course teacher notification
router.post('/course-teacher/:id', async (req, res) => {
    try {
        const { description, state_name } = req.body;
        const { id } = req.params;
        const courseNotificationRepo = database_1.AppDataSource.getRepository(CourseNotification_1.CourseNotification);
        const notification = courseNotificationRepo.create({
            description,
            state_name,
            id_project: parseInt(id)
        });
        const result = await courseNotificationRepo.save(notification);
        console.log('Notification Complete!!');
        res.send(result);
    }
    catch (error) {
        console.error('Create course teacher notification error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});
exports.default = router;
//# sourceMappingURL=Notification.js.map