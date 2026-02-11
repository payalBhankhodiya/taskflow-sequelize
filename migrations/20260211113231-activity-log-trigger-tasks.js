'use strict';

export async function up(queryInterface, Sequelize) {
  await queryInterface.sequelize.query(`
    CREATE FUNCTION log_task_changes()
    RETURNS TRIGGER AS $$
    BEGIN 
        IF(TG_OP = 'DELETE') THEN
            INSERT INTO activity_log(task_id, action_type, old_data)
            VALUES (OLD.id, 'DELETE', to_jsonb(OLD));
            RETURN OLD;

        ELSIF(TG_OP = 'UPDATE') THEN
            INSERT INTO activity_log(task_id, action_type, old_data, new_data)
            VALUES (NEW.id, 'UPDATE', to_jsonb(OLD), to_jsonb(NEW));
            RETURN NEW;

        ELSIF(TG_OP = 'INSERT') THEN
            INSERT INTO activity_log(task_id, action_type, new_data)
            VALUES (NEW.id, 'INSERT', to_jsonb(NEW));
            RETURN NEW;
        END IF;
        RETURN NULL;
    END;
    $$ LANGUAGE plpgsql;
    `);


 await queryInterface.sequelize.query(`
      CREATE TRIGGER trigger_log_task_changes
      AFTER INSERT OR UPDATE OR DELETE ON tasks
      FOR EACH ROW EXECUTE FUNCTION log_task_changes();
    `);
};
