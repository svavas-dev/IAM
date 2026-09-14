'use strict';

/**
 * Migration: 20260914140000-add-links-to-mentors-profile.js
 * Adds JSON links column to mentor profiles table (mentors_profiles / mentorsprofiles)
 * to support external portfolio, LinkedIn, GitHub, and professional links.
 */

module.exports = {
  async up(queryInterface, Sequelize) {
    const existingTables = await queryInterface.showAllTables();
    const mentorsTables = ['mentors_profiles', 'mentorsprofiles'].filter((t) => existingTables.includes(t));

    for (const tableName of mentorsTables) {
      const tableDef = await queryInterface.describeTable(tableName);

      if (!tableDef.links) {
        await queryInterface.addColumn(tableName, 'links', {
          type: Sequelize.JSON,
          allowNull: true,
        }).catch((err) => {
          console.warn(`[Migration Notice] ${tableName}.links:`, err.message);
        });
      }
    }
  },

  async down(queryInterface, Sequelize) {
    const existingTables = await queryInterface.showAllTables();
    const mentorsTables = ['mentors_profiles', 'mentorsprofiles'].filter((t) => existingTables.includes(t));

    for (const tableName of mentorsTables) {
      const tableDef = await queryInterface.describeTable(tableName);
      if (tableDef.links) {
        await queryInterface.removeColumn(tableName, 'links').catch((err) => {
          console.warn(`[Migration Notice] Revert ${tableName}.links:`, err.message);
        });
      }
    }
  }
};
