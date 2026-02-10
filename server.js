require('dotenv').config()
const { stopCronJob, startCronJob } = require('./cron/cronManager');
const { connectToDB, pool } = require('./db')

async function startServer() {
    await connectToDB()
    startCronJob()
}

async function shutdown() {
    stopCronJob()
    if (pool.isConnected)
        await pool.end()
}

process.on('SIGTERM', shutdown)
process.on('SIGINT', shutdown)

startServer()