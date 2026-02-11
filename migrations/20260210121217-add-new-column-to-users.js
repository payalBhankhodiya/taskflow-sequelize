"use strict";

export async function up(queryInterface, Sequelize) {
  await queryInterface.addColumn("tasks", "metadata", {
    type: Sequelize.JSONB,
    allowNull: true,
    defaultValue: {},
  });
}



