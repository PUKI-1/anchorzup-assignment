import * as sql from 'mssql';
import dotenv from 'dotenv';

dotenv.config();

function buildConfig(): sql.config {
  const base: sql.config = {
    server: process.env.DB_SERVER || 'localhost',
    database: process.env.DB_DATABASE || 'content_filter',
    port: parseInt(process.env.DB_PORT || '1433'),
    options: {
      encrypt: false,
      trustServerCertificate: true,
    },
  };

  if (process.env.DB_USER) {
    base.user = process.env.DB_USER;
    base.password = process.env.DB_PASSWORD;
  }

  return base;
}

let pool: sql.ConnectionPool | null = null;

export async function getPool(): Promise<sql.ConnectionPool> {
  if (!pool) {
    try {
      pool = await sql.connect(buildConfig());
    } catch (err) {
      pool = null;
      throw err;
    }
  }
  return pool;
}
