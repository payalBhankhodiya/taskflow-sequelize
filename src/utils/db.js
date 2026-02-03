import { Sequelize } from "sequelize";

const sequelize = new Sequelize(
  'taskflow_sequelize',
  'postgres',
  'postgres01',
  {
    host: 'localhost',
    dialect: 'postgres'
  },
);

export default sequelize;