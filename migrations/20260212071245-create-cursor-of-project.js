'use strict';

export async function up(queryInterface, Sequelize) {
  await queryInterface.sequelize.query(`
      CREATE INDEX idx_projects_cursor ON projects (created_at DESC, id DESC); 

    `);
};
