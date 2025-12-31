"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.dropTable("agents")
    await queryInterface.createTable("agents", {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
        allowNull: false,
      },

      admin_id: {
        type: Sequelize.STRING(64),
        allowNull: false,
      },

      fs_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        unique: true,
      },

      fs_password: {
        type: Sequelize.STRING(128),
        allowNull: false,
      },

      status: {
        type: Sequelize.STRING(20),
        allowNull: false,
        defaultValue: "offline",
      },

      // timestamps
      created_at: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.fn("NOW"),
      },
      updated_at: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.fn("NOW"),
      },
    });


    await queryInterface.addIndex("agents", ["admin_id"]);
    await queryInterface.addIndex("agents", ["status"]);

  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable("agents");
  },
};
