'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('cdrs', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.fn('gen_random_uuid'),
        allowNull: false,
        primaryKey: true,
      },

      // who called
      from: {
        type: Sequelize.STRING,
        allowNull: true,
      },

      // who was called (we’re overriding "voicemail" to agent id in your code)
      to: {
        type: Sequelize.STRING,
        allowNull: true,
      },

      direction: {
        type: Sequelize.ENUM('inbound', 'outbound', 'internal', 'unknown'),
        allowNull: false,
        defaultValue: 'unknown',
      },

      status: {
        type: Sequelize.ENUM('answered', 'missed', 'busy', 'cancelled', 'failed'),
        allowNull: false,
      },

      duration: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },

      start_time: {
        type: Sequelize.DATE,
        allowNull: true,
      },

      end_time: {
        type: Sequelize.DATE,
        allowNull: true,
      },

      recording: {
        type: Sequelize.STRING,
        allowNull: true,
      },

      // FK → agents.id (UUID)
      agent_id: {
        type: Sequelize.UUID,
        allowNull: true,
        references: {
          model: 'agents', // make sure this matches FsAgent.tableName
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
        comment: 'FreeSWITCH agent/extension id, e.g. 1001',
      },

      // FK → contacts.id (UUID)
      contact_id: {
        type: Sequelize.UUID,
        allowNull: true,
        references: {
          model: 'contacts',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },

      created_at: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.fn('NOW'),
      },

      updated_at: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.fn('NOW'),
      },
    });
  },

  async down(queryInterface, Sequelize) {
    // Drop table first (it uses the enums)
    await queryInterface.dropTable('cdrs');

    // Clean up enum types (Postgres only)
    await queryInterface.sequelize.query(
      'DROP TYPE IF EXISTS "enum_cdrs_direction";'
    );
    await queryInterface.sequelize.query(
      'DROP TYPE IF EXISTS "enum_cdrs_status";'
    );
  },
};
