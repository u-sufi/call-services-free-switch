'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('projects', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
        allowNull: false,
      },
      name: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      api_key: {
        type: Sequelize.STRING,
        allowNull: false,
        unique: true,
      },
      telnyx_mode: {
        type: Sequelize.ENUM('own', 'rented'),
        allowNull: false,
        defaultValue: 'own',
      },
      telnyx_sip_username: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      telnyx_sip_password: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      telnyx_sip_domain: {
        type: Sequelize.STRING,
        allowNull: true,
        defaultValue: 'sip.telnyx.com',
      },
      webhook_url: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
    });

    // Add index on api_key for fast lookups
    await queryInterface.addIndex('projects', ['api_key'], {
      name: 'idx_projects_api_key',
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('projects');
  },
};

