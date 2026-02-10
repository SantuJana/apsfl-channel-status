const { pool } = require(".")

async function syncServers(payload) {
    const sql = `SELECT * FROM sync_servers($1::jsonb)`

    const { rows } = await pool.query(sql, [JSON.stringify(payload)])

    return rows
}

module.exports = {
    syncServers
}