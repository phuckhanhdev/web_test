require("dotenv").config({ path: ".env.local" });
const mysql2 = require("mysql2");

// Global singleton pool instance - use globalThis to persist across module reloads in Next.js
let pool = null;

function connectToDatabase() {
  // Use globalThis to ensure singleton across all module instances in Next.js
  if (typeof globalThis !== 'undefined' && globalThis.__mysqlPool) {
    return globalThis.__mysqlPool;
  }

  // Create connection pool if it doesn't exist
  if (!pool) {
    console.log("Creating MySQL connection pool...");
    
    pool = mysql2.createPool({
      host: process.env.DB_HOST,
      port: process.env.DB_PORT,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      ssl: {
        rejectUnauthorized: false, // Aiven uses self-signed certificates
      },
      waitForConnections: true,
      connectionLimit: 10, // Maximum number of connections in the pool
      queueLimit: 0, // Unlimited queue
      enableKeepAlive: true,
      keepAliveInitialDelay: 0,
      // Pool-specific settings (not connection settings)
      // acquireTimeout is valid for pool.promise(), but not for createPool
      // Remove invalid options that cause warnings
    });

    // Store in globalThis for Next.js hot-reload persistence
    if (typeof globalThis !== 'undefined') {
      globalThis.__mysqlPool = pool;
    }

    // Handle pool errors (only log actual errors, not normal connection events)
    pool.on('error', (err) => {
      console.error('Database pool error:', err);
      if (err.code === 'PROTOCOL_CONNECTION_LOST' || err.code === 'ECONNRESET') {
        console.log('Database connection lost, pool will handle reconnection');
      } else if (err.code === 'ER_CON_COUNT_ERROR') {
        console.error('Too many connections - check connectionLimit setting');
      }
    });

    // Only log pool creation once
    console.log("MySQL connection pool created successfully!");
  }

  return pool;
}

// Export singleton function
module.exports = connectToDatabase;
