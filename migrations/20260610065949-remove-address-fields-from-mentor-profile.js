"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.removeColumn(
      "mentors_profiles",
      "addressline1"
    );

    await queryInterface.removeColumn(
      "mentors_profiles",
      "addressline2"
    );

    await queryInterface.removeColumn(
      "mentors_profiles",
      "district"
    );

    await queryInterface.removeColumn(
      "mentors_profiles",
      "pincode"
    );
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.addColumn(
      "mentors_profiles",
      "addressline1",
      {
        type: Sequelize.STRING,
        allowNull: true,
      }
    );

    await queryInterface.addColumn(
      "mentors_profiles",
      "addressline2",
      {
        type: Sequelize.STRING,
        allowNull: true,
      }
    );

    await queryInterface.addColumn(
      "mentors_profiles",
      "district",
      {
        type: Sequelize.STRING,
        allowNull: false,
      }
    );

    await queryInterface.addColumn(
      "mentors_profiles",
      "pincode",
      {
        type: Sequelize.STRING,
        allowNull: false,
      }
    );
  },
};