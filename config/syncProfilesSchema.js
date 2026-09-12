const { DataTypes } = require("sequelize");

/**
 * Idempotent schema updater for profile tables in IAM service.
 * Safely adds new domain-agnostic fields if they don't already exist.
 */
const syncProfilesSchema = async (sequelize) => {
  try {
    const queryInterface = sequelize.getQueryInterface();
    const existingTables = await queryInterface.showAllTables();

    // 1. Sync teamsprofiles / teamsprofile columns
    const teamsTableCandidates = ["teamsprofiles", "teamsprofile"].filter((t) =>
      existingTables.includes(t)
    );

    for (const tableName of teamsTableCandidates) {
      try {
        const teamsCols = await queryInterface.describeTable(tableName);

        const teamsNewCols = {
          contact_number: { type: DataTypes.STRING(50), allowNull: true },
          state: { type: DataTypes.STRING(100), allowNull: true },
          city: { type: DataTypes.STRING(100), allowNull: true },
          primary_discipline: { type: DataTypes.STRING(100), allowNull: true },
          department: { type: DataTypes.STRING(100), allowNull: true },
          academic_year: { type: DataTypes.STRING(100), allowNull: true },
          domain_expertise: { type: DataTypes.JSON, allowNull: true },
          languages: { type: DataTypes.JSON, allowNull: true },
          project_experience: { type: DataTypes.TEXT, allowNull: true },
        };

        for (const [colName, colDef] of Object.entries(teamsNewCols)) {
          if (!teamsCols[colName]) {
            console.log(`[IAM DB] Adding column ${colName} to ${tableName}...`);
            await queryInterface.addColumn(tableName, colName, colDef).catch((e) =>
              console.warn(`[IAM DB] Column ${colName} notice on ${tableName}:`, e.message)
            );
          }
        }

        if (teamsCols.profilePhoto) {
          await queryInterface
            .changeColumn(tableName, "profilePhoto", {
              type: DataTypes.TEXT("long"),
              allowNull: true,
            })
            .catch(() => {});
        } else {
          await queryInterface
            .addColumn(tableName, "profilePhoto", {
              type: DataTypes.TEXT("long"),
              allowNull: true,
            })
            .catch(() => {});
        }
      } catch (err) {
        console.warn(`[IAM DB] ${tableName} schema sync notice:`, err.message);
      }
    }

    // 2. Sync mentors_profiles / mentorsprofiles columns
    const mentorsTableCandidates = ["mentors_profiles", "mentorsprofiles"].filter((t) =>
      existingTables.includes(t)
    );

    for (const tableName of mentorsTableCandidates) {
      try {
        const mentorsCols = await queryInterface.describeTable(tableName);

        const mentorsNewCols = {
          mentor_type: {
            type: DataTypes.ENUM("faculty", "industry"),
            defaultValue: "industry",
          },
          Firstname: { type: DataTypes.STRING(255), allowNull: true },
          middlename: { type: DataTypes.STRING(255), allowNull: true },
          lastname: { type: DataTypes.STRING(255), allowNull: true },
          contact_number: { type: DataTypes.STRING(50), allowNull: true },
          country: { type: DataTypes.STRING(100), allowNull: true },
          state: { type: DataTypes.STRING(100), allowNull: true },
          city: { type: DataTypes.STRING(100), allowNull: true },
          pincode: { type: DataTypes.STRING(20), allowNull: true },
          gender: {
            type: DataTypes.ENUM("MALE", "FEMALE", "OTHER", "PREFER_NOT_TO_SAY"),
            defaultValue: "MALE",
          },
          about: { type: DataTypes.TEXT, allowNull: true },
          primary_discipline: { type: DataTypes.STRING(100), allowNull: true },
          mentorship_areas: { type: DataTypes.JSON, allowNull: true },
          institution: { type: DataTypes.STRING(255), allowNull: true },
          department: { type: DataTypes.STRING(255), allowNull: true },
          designation: { type: DataTypes.STRING(255), allowNull: true },
          highest_qualification: { type: DataTypes.STRING(255), allowNull: true },
          emp_id: { type: DataTypes.STRING(100), allowNull: true },
          publications: { type: DataTypes.TEXT, allowNull: true },
          organization: { type: DataTypes.STRING(255), allowNull: true },
          industry_sector: { type: DataTypes.STRING(255), allowNull: true },
          company_location: { type: DataTypes.STRING(255), allowNull: true },
          entrpreneurhsip_exp: { type: DataTypes.STRING(50), defaultValue: "None" },
          key_achievements: { type: DataTypes.TEXT, allowNull: true },
        };

        for (const [colName, colDef] of Object.entries(mentorsNewCols)) {
          if (!mentorsCols[colName]) {
            console.log(`[IAM DB] Adding column ${colName} to ${tableName}...`);
            await queryInterface.addColumn(tableName, colName, colDef).catch((e) =>
              console.warn(`[IAM DB] Column ${colName} notice on ${tableName}:`, e.message)
            );
          }
        }

        if (mentorsCols.profilePhoto) {
          await queryInterface
            .changeColumn(tableName, "profilePhoto", {
              type: DataTypes.TEXT("long"),
              allowNull: true,
            })
            .catch(() => {});
        } else {
          await queryInterface
            .addColumn(tableName, "profilePhoto", {
              type: DataTypes.TEXT("long"),
              allowNull: true,
            })
            .catch(() => {});
        }
      } catch (err) {
        console.warn(`[IAM DB] ${tableName} schema sync notice:`, err.message);
      }
    }
  } catch (err) {
    console.warn("[IAM DB] Schema sync skipped:", err.message);
  }
};

module.exports = syncProfilesSchema;
