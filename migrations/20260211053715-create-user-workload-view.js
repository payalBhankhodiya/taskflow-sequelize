"use strict";

export async function up(queryInterface, Sequelize) {
  await queryInterface.sequelize.query(`
      CREATE VIEW user_workload AS
      SELECT 
        u.id AS user_id,
        u.username,
        COUNT(t.id) AS total_tasks,
        COUNT(CASE WHEN t.due_date < NOW() AND t.status != 'done' THEN 1 END) AS overdue_tasks,
        COUNT(CASE 
              WHEN t.due_date BETWEEN NOW() AND NOW() + INTERVAL '7 days'
              THEN 1 
            END) AS due_this_week
      FROM users u
      LEFT JOIN tasks t ON t.assignee_id = u.id
      GROUP BY u.id;
    `);
}

