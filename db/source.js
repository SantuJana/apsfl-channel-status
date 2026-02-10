const { pool } = require('../db')

async function getAllEnabledSources() {
    const sql = `SELECT * FROM sources WHERE enabled = true;`

    const result = await pool.query(sql)

    return result.rows
}

module.exports = {
    getAllEnabledSources
}