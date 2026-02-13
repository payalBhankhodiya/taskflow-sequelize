import sequelize from "../utils/db.js";
import { DataTypes } from 'sequelize';
import bcrypt from 'bcryptjs';


const LogUser = sequelize.define(
'LogUser', 
{
  username: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  password: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  }
}, 
{
  hooks: {
    beforeCreate: async (user) => {
      user.password = await bcrypt.hash(user.password, 10);
    }
  },
  modelName: 'LogUser',
  tableName: 'log_users'
});


LogUser.prototype.validPassword = async function (password) {
  return await bcrypt.compare(password, this.password);
};

export default LogUser;

