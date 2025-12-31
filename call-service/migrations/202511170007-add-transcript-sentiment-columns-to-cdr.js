'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('cdrs', 'transcript', {
      type: Sequelize.TEXT,
      allowNull: true,
    });

    await queryInterface.addColumn('cdrs', 'sentiment_analysis', {
      type: Sequelize.TEXT,
      allowNull: true,
    });

    await queryInterface.addColumn('cdrs', 'red_flag', {
      type: Sequelize.BOOLEAN,
      allowNull: true,
      defaultValue: false,
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('cdrs', 'transcript');
    await queryInterface.removeColumn('cdrs', 'sentiment_analysis');
    await queryInterface.removeColumn('cdrs', 'red_flag');
  },
};

