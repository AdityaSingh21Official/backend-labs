import mysql from "mysql2/promise";
import { config } from "dotenv";

config();

const dbconn = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  allowPublicKeyRetrieval: true,
});

async function testConnection() {
  try {
    const testConn = await dbconn.getConnection();
    await testConn.ping();
    testConn.release();
    console.log("DB Connection Succesfull");
  } catch (error) {
    console.log("DB connection Error");
    throw new Error(error);
  }
}

export { dbconn, testConnection };
