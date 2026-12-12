import mysql from "mysql2/promise";

const dbPool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  allowPublicKeyRetrieval: true,
});

const testSQLConn = async () => {
  try {
    const tempConn = await dbPool.getConnection();
    await tempConn.ping();
    tempConn.release();

    console.log("MySQL connection succesfull");
  } catch (error) {
    console.log("MySQL connection Error");

    throw new Error(error);
  }
};

export { dbPool, testSQLConn };
