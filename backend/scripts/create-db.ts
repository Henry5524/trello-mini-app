import { Client } from 'pg';
import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(__dirname, '..', '.env') });

const DB_HOST = process.env.DB_HOST || 'localhost';
const DB_PORT = parseInt(process.env.DB_PORT || '5432', 10);
const DB_USERNAME = process.env.DB_USERNAME || 'postgres';
const DB_PASSWORD = process.env.DB_PASSWORD || 'postgres';
const DB_NAME = process.env.DB_NAME || 'trello-mini-app';

async function createDatabase() {
  const client = new Client({
    host: DB_HOST,
    port: DB_PORT,
    user: DB_USERNAME,
    password: DB_PASSWORD,
    database: 'postgres',
  });

  try {
    await client.connect();
    console.log(`Connected to PostgreSQL at ${DB_HOST}:${DB_PORT}`);

    const res = await client.query(
      `SELECT 1 FROM pg_database WHERE datname = $1`,
      [DB_NAME],
    );

    if (res.rowCount && res.rowCount > 0) {
      console.log(`Database "${DB_NAME}" already exists — skipping creation.`);
    } else {
      await client.query(`CREATE DATABASE "${DB_NAME}"`);
      console.log(`Database "${DB_NAME}" created successfully!`);
    }
  } catch (error) {
    console.error('Failed to create database:', error.message);
    process.exit(1);
  } finally {
    await client.end();
  }
}

createDatabase();
