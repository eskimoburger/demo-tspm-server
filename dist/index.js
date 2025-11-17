"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("reflect-metadata");
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const path_1 = __importDefault(require("path"));
const dotenv = __importStar(require("dotenv"));
const database_1 = require("./config/database");
const upload_route_1 = __importDefault(require("./routes/upload.route"));
const User_1 = __importDefault(require("./routes/User"));
const UserDetail_1 = __importDefault(require("./routes/UserDetail"));
const AllStudent_1 = __importDefault(require("./routes/AllStudent"));
const Allteacher_1 = __importDefault(require("./routes/Allteacher"));
const Project_1 = __importDefault(require("./routes/Project"));
const Notification_1 = __importDefault(require("./routes/Notification"));
const test_route_1 = __importDefault(require("./routes/test.route"));
const finalProject_1 = __importDefault(require("./routes/finalProject"));
const finalTeacher_1 = __importDefault(require("./routes/finalTeacher"));
const finalCourseTeacher_1 = __importDefault(require("./routes/finalCourseTeacher"));
const finalProfile_1 = __importDefault(require("./routes/finalProfile"));
const finalFetchAll_1 = __importDefault(require("./routes/finalFetchAll"));
// Load environment variables
dotenv.config();
// Global base directory
global.__basedir = __dirname;
const app = (0, express_1.default)();
// Middleware
app.use((0, cors_1.default)());
app.use(express_1.default.json());
app.use(express_1.default.urlencoded({ extended: true }));
// Static file serving
app.use(express_1.default.static(path_1.default.join(__dirname, '../public/uploads/')));
app.use(express_1.default.static('../public/uploads/'));
// Register routes
(0, upload_route_1.default)(app);
app.use('/user', User_1.default);
app.use('/student', UserDetail_1.default);
app.use('/allstudent', AllStudent_1.default);
app.use('/allteacher', Allteacher_1.default);
app.use('/project', Project_1.default);
app.use('/notification', Notification_1.default);
app.use('/students', test_route_1.default);
app.use('/final-project', finalProject_1.default);
app.use('/final-teacher', finalTeacher_1.default);
app.use('/final-course', finalCourseTeacher_1.default);
app.use('/final-profile', finalProfile_1.default);
app.use('/final-fetch', finalFetchAll_1.default);
// Health check endpoint
app.get('/', (req, res) => {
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
        await (0, database_1.initializeDatabase)();
        // Start Express server
        app.listen(PORT, () => {
            console.log('🚀 Server running on port ' + PORT);
            console.log('📁 Upload directory:', path_1.default.join(__dirname, '../public/uploads/'));
            console.log('🔗 Environment:', process.env.NODE_ENV || 'development');
        });
    }
    catch (error) {
        console.error('Failed to start server:', error);
        process.exit(1);
    }
};
startServer();
exports.default = app;
//# sourceMappingURL=index.js.map