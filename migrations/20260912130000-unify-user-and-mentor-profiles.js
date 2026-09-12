'use strict';

/**
 * Migration: 20260912130000-unify-user-and-mentor-profiles.js
 * Unifies student (teamsprofile) and mentor (mentors_profile) profile structures.
 * Domain-agnostic fields across all disciplines (Engineering, Commerce, Life Sciences, etc.)
 */

module.exports = {
  async up(queryInterface, Sequelize) {
    const existingTables = await queryInterface.showAllTables();

    // 1. Unify student/user profiles (teamsprofiles / teamsprofile)
    const teamsTables = ['teamsprofiles', 'teamsprofile'].filter((t) => existingTables.includes(t));
    for (const tableName of teamsTables) {
      const tableDef = await queryInterface.describeTable(tableName);

      const studentColumns = {
        contact_number: { type: Sequelize.STRING(50), allowNull: true },
        state: { type: Sequelize.STRING(100), allowNull: true },
        city: { type: Sequelize.STRING(100), allowNull: true },
        primary_discipline: { type: Sequelize.STRING(100), allowNull: true },
        department: { type: Sequelize.STRING(100), allowNull: true },
        academic_year: { type: Sequelize.STRING(100), allowNull: true },
        domain_expertise: { type: Sequelize.JSON, allowNull: true },
        languages: { type: Sequelize.JSON, allowNull: true },
        project_experience: { type: Sequelize.TEXT, allowNull: true },
      };

      for (const [colName, colDef] of Object.entries(studentColumns)) {
        if (!tableDef[colName]) {
          await queryInterface.addColumn(tableName, colName, colDef).catch((err) => {
            console.warn(`[Migration Notice] ${tableName}.${colName}:`, err.message);
          });
        }
      }

      // Ensure profilePhoto is LONGTEXT
      if (tableDef.profilePhoto) {
        await queryInterface.changeColumn(tableName, 'profilePhoto', {
          type: Sequelize.TEXT('long'),
          allowNull: true,
        }).catch(() => {});
      } else {
        await queryInterface.addColumn(tableName, 'profilePhoto', {
          type: Sequelize.TEXT('long'),
          allowNull: true,
        }).catch(() => {});
      }
    }

    // 2. Unify mentor profiles (mentors_profiles / mentorsprofiles)
    const mentorsTables = ['mentors_profiles', 'mentorsprofiles'].filter((t) => existingTables.includes(t));
    for (const tableName of mentorsTables) {
      const tableDef = await queryInterface.describeTable(tableName);

      const mentorColumns = {
        mentor_type: {
          type: Sequelize.ENUM('faculty', 'industry'),
          defaultValue: 'industry',
        },
        Firstname: { type: Sequelize.STRING(255), allowNull: true },
        middlename: { type: Sequelize.STRING(255), allowNull: true },
        lastname: { type: Sequelize.STRING(255), allowNull: true },
        contact_number: { type: Sequelize.STRING(50), allowNull: true },
        country: { type: Sequelize.STRING(100), allowNull: true },
        state: { type: Sequelize.STRING(100), allowNull: true },
        city: { type: Sequelize.STRING(100), allowNull: true },
        pincode: { type: Sequelize.STRING(20), allowNull: true },
        gender: {
          type: Sequelize.ENUM('MALE', 'FEMALE', 'OTHER', 'PREFER_NOT_TO_SAY'),
          defaultValue: 'MALE',
        },
        about: { type: Sequelize.TEXT, allowNull: true },
        primary_discipline: { type: Sequelize.STRING(100), allowNull: true },
        mentorship_areas: { type: Sequelize.JSON, allowNull: true },
        institution: { type: Sequelize.STRING(255), allowNull: true },
        department: { type: Sequelize.STRING(255), allowNull: true },
        designation: { type: Sequelize.STRING(255), allowNull: true },
        highest_qualification: { type: Sequelize.STRING(255), allowNull: true },
        emp_id: { type: Sequelize.STRING(100), allowNull: true },
        publications: { type: Sequelize.TEXT, allowNull: true },
        organization: { type: Sequelize.STRING(255), allowNull: true },
        industry_sector: { type: Sequelize.STRING(255), allowNull: true },
        company_location: { type: Sequelize.STRING(255), allowNull: true },
        entrpreneurhsip_exp: { type: Sequelize.STRING(50), defaultValue: 'None' },
        key_achievements: { type: Sequelize.TEXT, allowNull: true },
      };

      for (const [colName, colDef] of Object.entries(mentorColumns)) {
        if (!tableDef[colName]) {
          await queryInterface.addColumn(tableName, colName, colDef).catch((err) => {
            console.warn(`[Migration Notice] ${tableName}.${colName}:`, err.message);
          });
        }
      }

      // Ensure profilePhoto is LONGTEXT
      if (tableDef.profilePhoto) {
        await queryInterface.changeColumn(tableName, 'profilePhoto', {
          type: Sequelize.TEXT('long'),
          allowNull: true,
        }).catch(() => {});
      } else {
        await queryInterface.addColumn(tableName, 'profilePhoto', {
          type: Sequelize.TEXT('long'),
          allowNull: true,
        }).catch(() => {});
      }
    }
  },

  async down(queryInterface, Sequelize) {
    const existingTables = await queryInterface.showAllTables();

    // Revert student columns
    const teamsTables = ['teamsprofiles', 'teamsprofile'].filter((t) => existingTables.includes(t));
    for (const tableName of teamsTables) {
      const colsToRemove = [
        'contact_number',
        'state',
        'city',
        'primary_discipline',
        'department',
        'academic_year',
        'domain_expertise',
        'languages',
        'project_experience',
      ];
      for (const col of colsToRemove) {
        await queryInterface.removeColumn(tableName, col).catch(() => {});
      }
    }

    // Revert mentor columns
    const mentorsTables = ['mentors_profiles', 'mentorsprofiles'].filter((t) => existingTables.includes(t));
    for (const tableName of mentorsTables) {
      const colsToRemove = [
        'mentor_type',
        'Firstname',
        'middlename',
        'lastname',
        'contact_number',
        'country',
        'state',
        'city',
        'pincode',
        'gender',
        'about',
        'primary_discipline',
        'mentorship_areas',
        'institution',
        'department',
        'designation',
        'highest_qualification',
        'emp_id',
        'publications',
        'organization',
        'industry_sector',
        'company_location',
        'entrpreneurhsip_exp',
        'key_achievements',
      ];
      for (const col of colsToRemove) {
        await queryInterface.removeColumn(tableName, col).catch(() => {});
      }
    }
  },
};
