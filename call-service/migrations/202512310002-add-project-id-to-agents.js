'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Add project_id column to agents table
    await queryInterface.addColumn('agents', 'project_id', {
      type: Sequelize.UUID,
      allowNull: true, // Allow null initially for existing records
      references: {
        model: 'projects',
        key: 'id',
      },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL',
    });

    // Add index for faster queries
    await queryInterface.addIndex('agents', ['project_id'], {
      name: 'idx_agents_project_id',
    });

    // Add external_user_id column for mapping to client's user IDs
    await queryInterface.addColumn('agents', 'external_user_id', {
      type: Sequelize.STRING,
      allowNull: true,
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn('agents', 'external_user_id');
    await queryInterface.removeIndex('agents', 'idx_agents_project_id');
    await queryInterface.removeColumn('agents', 'project_id');
  },
};

