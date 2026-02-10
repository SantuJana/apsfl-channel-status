const { pool } = require(".")

async function syncChannels(payload) {
    const sql = `SELECT * FROM sync_channels($1::jsonb)`

    const { rows } = await pool.query(sql, [JSON.stringify(payload)])

    return rows
}

module.exports = {
    syncChannels
}