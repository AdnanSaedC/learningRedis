import express from 'express'
import Redis from 'ioredis'

const app = express()
app.use(express.json())

const redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379')

const KEY = 'leaderboard'

// Using reverse rank here instead of the normal rank because, in Redis, usually they store the value in ascending order. We are going with reverse because we want to get the value from the top to the bottom in descending order. 

// 1. ZADD key score member -> add or update a player's score
app.post('/leaderboard/add', async (req, res) => {
    const { player, score } = req.body
    const result = await redis.zadd(KEY, score, player)
    res.json({ result })
})

// 2. ZINCRBY key increment member -> increase a player's score
app.post('/leaderboard/increment', async (req, res) => {
    const { player, increment } = req.body
    const newScore = await redis.zincrby(KEY, increment, player)
    res.json({ player, score: Number(newScore) })
})

// 3. ZREVRANGE key start stop(here last) WITHSCORES -> top players (highest first)
app.get('/leaderboard', async (req, res) => {
    const result = await redis.zrevrange(KEY, 0, -1, 'WITHSCORES')

    const leaderboard = []
    for (let i = 0; i < result.length; i += 2) {
        leaderboard.push({ player: result[i], score: Number(result[i + 1]) })
    }

    res.json({ leaderboard })
})

// 4. ZREVRANK key member -> 0-based rank (null if player does not exist)
app.get('/leaderboard/rank/:player', async (req, res) => {
    const { player } = req.params
    const rank = await redis.zrevrank(KEY, player)
    const score = await redis.zscore(KEY, player)

    res.json({
        player,
        rank: rank === null ? null : rank + 1, // +1 so top player is rank 1
        score: score === null ? null : Number(score)
    })
})

app.listen(3000, () => {
    console.log('Server is running on http://localhost:3000')
})
