'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Add project_id column to cdrs table
    await queryInterface.addColumn('cdrs', 'project_id', {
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
    await queryInterface.addIndex('cdrs', ['project_id'], {
      name: 'idx_cdrs_project_id',
    });

    // Add composite index for project + agent queries
    await queryInterface.addIndex('cdrs', ['project_id', 'agent_id'], {
      name: 'idx_cdrs_project_agent',
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeIndex('cdrs', 'idx_cdrs_project_agent');
    await queryInterface.removeIndex('cdrs', 'idx_cdrs_project_id');
    await queryInterface.removeColumn('cdrs', 'project_id');
  },
};

