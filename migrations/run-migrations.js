'use strict';

/**
 * Migration runner script for IAM service.
 * Usage: node migrations/run-migrations.js
 */
require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const sequelize = require('../config/db');
const migrations = [
  { name: 'unify-user-and-mentor-profiles', module: require('./20260912130000-unify-user-and-mentor-profiles') },
  { name: 'add-links-to-mentors-profile', module: require('./20260914140000-add-links-to-mentors-profile') }
];

async function run() {
  console.log('🚀 Starting IAM database migrations...');
  try {
    await sequelize.authenticate();
    console.log('✅ Database connected successfully.');

    const queryInterface = sequelize.getQueryInterface();
    for (const mig of migrations) {
      console.log(`⏳ Running migration: ${mig.name}...`);
      await mig.module.up(queryInterface, sequelize.Sequelize);
      console.log(`✅ Completed: ${mig.name}`);
    }

    console.log('🎉 All IAM database migrations completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  }
}

run();
