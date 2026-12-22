require('dotenv').config();

const app = require('./app');
const { sequelize } = require('./models');
const { startJobs } = require('./jobs');

const PORT = process.env.PORT || 8080;

async function start() {
  try {
    // Test database connection
    await sequelize.authenticate();
    console.log('Database connection established successfully.');

    // Sync models (equivalent to JPA ddl-auto=update)
    //alter:true will update the tables to match the models without dropping them
    //but it is not recommended for production use, as it may lead 
    // to data loss or corruption if the models change significantly.
    //
    // Which is why a deployed instance sets DB_SYNC=false once its schema
    // exists: otherwise every restart runs an unattended ALTER across every
    // table against the only copy of the data, and adds that round-trip to each
    // cold start. Set it back to true for one boot after changing a model —
    // the models are still the only schema definition there is.
    if (process.env.DB_SYNC !== 'false') {
      await sequelize.sync({ alter: true });
      console.log('Database models synchronized.');
    } else {
      console.log('Schema sync skipped (DB_SYNC=false).');
    }

    // Background schedule. Off by default — see jobs/index.js.
    startJobs();

    // Start server
    app.listen(PORT, () => {
      console.log(`Welcome to Nearzy!`);
      console.log(`Server running on port ${PORT}`);
      console.log(`Swagger UI: http://localhost:${PORT}/swagger-ui`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

start();
