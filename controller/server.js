const API_SIGNATURE = process.env.API_SIGNATURE

if (!API_SIGNATURE) throw new Error('API_SIGNATURE environment variable not set.')

async function fetchServers(config) {
    const { host, port, protocol } = config
    const httpProtocol = protocol === 'ws' ? 'http' : 'https'

    const url = `${httpProtocol}://${host}:${port}/V1/REST/external/server`

    try {
        const response = await fetch(url, {
            headers: {
                "x-vtpl-signature": API_SIGNATURE
            }
        })

        if (!response.ok) {
            console.log('HTTP response not OK ', host)
            return []
        }

        const data = await response.json()
        const [finalData] = await Promise.all([data.result.map(server => ({...server, sourceid: config.id}))])

        return finalData
    } catch (error) {
        console.log(error)
        console.log('Failed to fetch servers for source ', host)
        return []
    }
}

module.exports = {
    fetchServers
}