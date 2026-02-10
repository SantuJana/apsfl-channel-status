const { pool } = require(".")

async function insertBulkChannelStatus(batchData) {
    try {
        const sql = `SELECT insert_channelstatus($1::jsonb)`
    
        const { rows } = pool.query(sql, [JSON.stringify(batchData)])
    } catch (error) {
    }
}

module.exports = {
    insertBulkChannelStatus
}