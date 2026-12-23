/** @type { import("drizzle-kit").Config } */
export default {
    schema: "./utils/Schema.jsx",
    driver: 'pg',
    dbCredentials: {
      connectionString: process.env.DATABASE_URL,
    }
  };