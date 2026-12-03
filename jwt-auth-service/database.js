import mysql from "mysql2/promise";

const dbPool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

async function testConnection() {
  try {
    const tempConn = await dbPool.getConnection();
    await tempConn.ping();
    tempConn.release();
    console.log("Database connection Succesfull");
  } catch (error) {
    console.log("database connection Error");
    throw new Error(error);
  }
}

export { dbPool, testConnection };
