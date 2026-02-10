const cron = require('node-cron')
const { getAllEnabledSources } = require('../db/source')
const { fetchServers } = require('../controller/server')
const { syncServers } = require('../db/server')
const { fetchChannels, fetchChannelStatus } = require('../controller/channel')
const { syncChannels } = require('../db/channel')
const { insertBulkChannelStatus } = require('../db/channelStatus')

job = null 

function stopCronJob() {
    if (job) {
        job.stop()
        job.destroy()
        job = null
    }
}

async function handleServerLevelWork(source, server, now) {
    const fetchedChannels = await fetchChannels(source, server.serverid, server.id)
    if (!fetchedChannels || !fetchedChannels.length) return

    const channels = await syncChannels(fetchedChannels)
    const [channelIdObject] = await Promise.all([channels.reduce((acc, channel) => {
        acc[channel.channelid] = channel.id
        return acc
    }, ({}))])

    let channelStatus = await fetchChannelStatus(source, server.serverid, channelIdObject, now)
    channelStatus = (await Promise.all([channelStatus.filter(channel => !!channel.channelid)]))[0]
    
    insertBulkChannelStatus(channelStatus)
}

async function handleProcess() {
    const now = new Date()
    now.setSeconds(0)
    now.setMilliseconds(0)

    const sources = await getAllEnabledSources()
    
    for (const source of sources) {
        const fetchedServers = await fetchServers(source)
        if (!fetchedServers || !fetchedServers.length) continue

        const servers = await syncServers(fetchedServers)
    
        for (const server of servers) {
            handleServerLevelWork(source, server, now)
        }
    }
}

function startCronJob() {
    stopCronJob()

    job = cron.schedule('*/5 * * * *', async () => {
        try {
            handleProcess()
        } catch (error) {
            console.log('corn error: ', error.message)
        }
    }, { timezone: 'Asia/Kolkata' })
}

module.exports = {
    startCronJob,
    stopCronJob,
}