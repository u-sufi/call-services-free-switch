'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Add project_id column to contacts table
    await queryInterface.addColumn('contacts', 'project_id', {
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
    await queryInterface.addIndex('contacts', ['project_id'], {
      name: 'idx_contacts_project_id',
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeIndex('contacts', 'idx_contacts_project_id');
    await queryInterface.removeColumn('contacts', 'project_id');
  },
};

