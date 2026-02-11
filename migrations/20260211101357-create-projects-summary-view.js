'use strict';

export async function up(queryInterface, Sequelize) {
  await queryInterface.sequelize.query(`
      CREATE VIEW projects_summary AS
          SELECT 
              p.id AS project_id,
              p.name AS project_name,
              u.username AS owner_name,
              COUNT(t.id) AS task_count_by_status,
              1 AS member_count
          FROM projects p
          LEFT JOIN users u
              ON p.owner_id = u.id
          LEFT JOIN tasks t
              ON p.id = t.project_id
          GROUP BY p.id, p.name, u.username;
    `);
}
// export async function down(queryInterface, Sequelize) {
//   await queryInterface.sequelize.query(`
//       DROP VIEW IF EXISTS project_summary;

//     `);
// };
