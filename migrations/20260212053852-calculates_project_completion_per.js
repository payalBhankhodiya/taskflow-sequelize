'use strict';

export async function up(queryInterface, Sequelize) {
  await queryInterface.sequelize.query(`
      CREATE FUNCTION calculate_project_completion(p_id INT)
          RETURNS NUMERIC AS $$
          DECLARE
              completion_percentage NUMERIC;
          BEGIN
              SELECT 
                  (COUNT(*) FILTER (WHERE status = 'done')::NUMERIC / 
                  NULLIF(COUNT(*), 0)::NUMERIC) * 100
              INTO completion_percentage
              FROM tasks
              WHERE project_id = p_id;

              RETURN COALESCE(completion_percentage, 0); 
          END;
          $$ LANGUAGE plpgsql; 

    `);
};

