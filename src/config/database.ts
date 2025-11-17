import { DataSource } from 'typeorm';
import * as dotenv from 'dotenv';

dotenv.config();

export const AppDataSource = new DataSource({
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
export const initializeDatabase = async (): Promise<void> => {
  try {
    if (!AppDataSource.isInitialized) {
      await AppDataSource.initialize();
      console.log('✅ Database connection established successfully');
    }
  } catch (error) {
    console.error('❌ Error during database initialization:', error);
    throw error;
  }
};

// Close database connection
export const closeDatabase = async (): Promise<void> => {
  try {
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
      console.log('Database connection closed');
    }
  } catch (error) {
    console.error('Error closing database connection:', error);
    throw error;
  }
};
