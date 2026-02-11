"use strict";

export async function up(queryInterface, Sequelize) {
  await queryInterface.sequelize.query(`
      CREATE INDEX tasks_search_idx 
      ON tasks 
      USING GIN (
      to_tsvector('english', coalesce(title,'') || ' ' || coalesce(description,''))
);
    `);
}
