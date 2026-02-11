'use strict';

export async function up(queryInterface, Sequelize) {
  await queryInterface.sequelize.query(`
      CREATE VIEW overdue_tasks AS
          SELECT 
              id, 
              title, 
              due_date, 
              assignee_id
          FROM 
              tasks
          WHERE 
              status != 'done'  
              AND due_date < CURRENT_DATE; 

    `);
};

export async function down(queryInterface, Sequelize) {
  await queryInterface.sequelize.query(`
      DROP VIEW IF EXISTS overdue_tasks;

    `);
}
