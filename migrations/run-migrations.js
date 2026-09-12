'use strict';

/**
 * Migration runner script for IAM service.
 * Usage: node migrations/run-migrations.js
 */
require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const sequelize = require('../config/db');
const migration = require('./20260912130000-unify-user-and-mentor-profiles');

async function run() {
  console.log('🚀 Starting profile schema unification migration...');
  try {
    await sequelize.authenticate();
    console.log('✅ Database connected successfully.');

    const queryInterface = sequelize.getQueryInterface();
    await migration.up(queryInterface, sequelize.Sequelize);

    console.log('🎉 Profile schema unification migration completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  }
}

run();
