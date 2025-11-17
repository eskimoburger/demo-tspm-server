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
Object.defineProperty(exports, "__esModule", { value: true });
exports.closeDatabase = exports.initializeDatabase = exports.AppDataSource = void 0;
const typeorm_1 = require("typeorm");
const dotenv = __importStar(require("dotenv"));
dotenv.config();
exports.AppDataSource = new typeorm_1.DataSource({
    type: 'mysql',
    host: process.env.DB_HOST || 'exbodcemtop76rnz.cbetxkdyhwsb.us-east-1.rds.amazonaws.com',
    port: parseInt(process.env.DB_PORT || '3306'),
    username: process.env.DB_USER || 'xjrben7pa20ve2ms',
    password: process.env.DB_PASSWORD || 'ucwst4ismkxsk7n5',
    database: process.env.DB_NAME || 'jsanxxmbidb1wksg',
    synchronize: false, // IMPORTANT: Set to false in production to avoid data loss
    logging: process.env.NODE_ENV === 'development',
    entities: [__dirname + '/../entities/**/*.{ts,js}'],
    migrations: [__dirname + '/../migrations/**/*.{ts,js}'],
    subscribers: [__dirname + '/../subscribers/**/*.{ts,js}'],
    charset: 'utf8mb4',
    timezone: 'Z',
    connectTimeout: 60000,
    extra: {
        connectionLimit: 10,
    },
});
// Initialize database connection
const initializeDatabase = async () => {
    try {
        if (!exports.AppDataSource.isInitialized) {
            await exports.AppDataSource.initialize();
            console.log('✅ Database connection established successfully');
        }
    }
    catch (error) {
        console.error('❌ Error during database initialization:', error);
        throw error;
    }
};
exports.initializeDatabase = initializeDatabase;
// Close database connection
const closeDatabase = async () => {
    try {
        if (exports.AppDataSource.isInitialized) {
            await exports.AppDataSource.destroy();
            console.log('Database connection closed');
        }
    }
    catch (error) {
        console.error('Error closing database connection:', error);
        throw error;
    }
};
exports.closeDatabase = closeDatabase;
//# sourceMappingURL=database.js.map