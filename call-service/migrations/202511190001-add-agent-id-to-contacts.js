'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('contacts', 'agent_id', {
      type: Sequelize.UUID,
      allowNull: true,
      references: {
        model: 'agents',
        key: 'id',
      },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL',
      comment: 'FK to agents.id - contacts belong to specific agent',
    });

    // Add index for faster queries
    await queryInterface.addIndex('contacts', ['agent_id'], {
      name: 'contacts_agent_id_idx',
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeIndex('contacts', 'contacts_agent_id_idx');
    await queryInterface.removeColumn('contacts', 'agent_id');
  },
};

