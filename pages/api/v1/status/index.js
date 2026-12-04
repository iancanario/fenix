import database from "infra/database.js";

async function status(req, res) {
  const dbName = process.env.POSTGRES_DB || "local_db";
  const updateAt = new Date().toISOString();
  const dbVersion = await database.query("SHOW server_version;");
  const dbMaxConnections = await database.query("SHOW max_connections;");
  const dbPgStatActivity = await database.query({
    text: "SELECT count(*)::int FROM pg_stat_activity WHERE datname = $1;",
    values: [dbName],
  });

  res.status(200).json({
    updateAt: updateAt,
    dependencies: {
      database: {
        version: dbVersion.rows[0].server_version,
        max_connections: parseInt(dbMaxConnections.rows[0].max_connections),
        open_connections: dbPgStatActivity.rows[0].count,
      },
    },
  });
}

export default status;
