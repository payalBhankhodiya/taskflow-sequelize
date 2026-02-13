'use strict';

export async function up(queryInterface, Sequelize) {
  await queryInterface.sequelize.query(`
      ALTER TABLE tasks
      ADD COLUMN search_vector tsvector;

    `);
};
