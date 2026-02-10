const API_SIGNATURE = process.env.API_SIGNATURE

if (!API_SIGNATURE) throw new Error('API_SIGNATURE environment variable not set.')

async function fetchChannels(config, serverid, uuid) {
    const { host, port, protocol } = config
    const httpProtocol = protocol === 'ws' ? 'http' : 'https'

    const url = `${httpProtocol}://${host}:${port}/V1/REST/external/${serverid}/channel`

    try {
        const response = await fetch(url, {
            headers: {
                "x-vtpl-signature": API_SIGNATURE
            }
        })

        if (!response.ok) {
            console.log('HTTP response for channels not OK ', host, serverid)
            return []
        }

        const data = await response.json()
        const [finalData] = await Promise.all([data.result.map(server => ({...server, serverid: uuid}))])

        return finalData
    } catch (error) {
        console.log(error)
        console.log('Failed to fetch channels for source ', host, serverid)
        return []
    }
}

async function fetchChannelStatus(config, serverid, channelIdObject, now) {
    const { host, port, protocol } = config
    const httpProtocol = protocol === 'ws' ? 'http' : 'https'

    const url = `${httpProtocol}://${host}:${port}/V1/REST/external/${serverid}/channel/status`

    try {
        const response = await fetch(url, {
            headers: {
                "x-vtpl-signature": API_SIGNATURE
            }
        })

        if (!response.ok) {
            console.log('HTTP response for channel status not OK ', host, serverid)
            return []
        }

        const data = await response.json()
        const [finalData] = await Promise.all([data.result.map(status => {
            
        return {...status, channelid: channelIdObject[status.channelid], ts: now}
    })])

        return finalData
    } catch (error) {
        console.log(error)
        console.log('Failed to fetch channel status for source ', host, serverid)
        return []
    }
}

module.exports = {
    fetchChannels,
    fetchChannelStatus
}