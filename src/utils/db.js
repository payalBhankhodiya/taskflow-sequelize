import { Sequelize } from "sequelize";
import dotenv from 'dotenv';

dotenv.config();

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST,
    dialect: "postgres",
    pool: {
      max: 10,
      min: 0,
      acquire: 30000,
      idle: 10000,
    },
  },
);

const logPoolMetrics = () => {
  const pool = sequelize.connectionManager.pool;
  console.log("Connection Pool Metrics:", {
    size: pool.size,
    available: pool.available,
    using: pool.using,
    waiting: pool.waiting,
  });
};

const monitoringInterval = setInterval(logPoolMetrics, 1000000);

export default sequelize;
