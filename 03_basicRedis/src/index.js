import express from 'express'
import Redis from 'ioredis'

const app = express()

// it is a middleware nothing much
app.use(express.json())

const redis = new Redis(
    process.env.REDIS_URL || 'redis://localhost:6379'
)

const BANNER_KEY = "applicationName:heroBars"

app.post("/banner", async (req, res) => {
    const response = await redis.set(BANNER_KEY, req.body.message);
    res.json({ message: "Banner message set successfully", response })
})

app.get("/banner", async (req, res) => {
    const message = await redis.get(BANNER_KEY);
    res.json({ message });
});

app.get("/banner/exist", async (req, res) => {
    const exists = await redis.exists(BANNER_KEY);
    // Usually, people send the binary response. You can send the binary response in two ways: you can take that `exist` and add to `!`, or you can just make it like a boolean `exist`. Both are fine. 
    // !!exist or Boolean(exist) or exist === 1, all are fine.
    res.json({ exists: !!exists, Value: exists });
})

app.delete("/banner", async (req, res) => {
    const message = await redis.del(BANNER_KEY)
    res.json({ message })
})

app.listen(3000, () => {
    console.log("Server is running")
})

// we dont have a dedicated update method here use the set method itself