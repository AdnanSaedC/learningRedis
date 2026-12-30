import express from 'express'
import Redis from 'ioredis'
import { emailQueue } from './queue.js'


const app = express()

// it is a middleware nothing much
app.use(express.json())

//We don't keep the entire data in the queue. We just keep the data related to the queue, like links and all, in Redis. We keep the other data in S3, the database, or somewhere like that. We have all the configuration, which allows you to only mark a particular thing ready when it's actually got done. 




const redis = new Redis(
    process.env.REDIS_URL || 'redis://localhost:6379'
)


app.post("/email", async (req, res) => {
    const { data } = req.body
    const response = await emailQueue.add(
        // nameOfTheJob
        "emailJob",
        {
            data //data
        },
        {
            // configuration
            attempts: 3,
            backoff: {
                // The thing is that initially, once the data fails, you have to wait for 1 second. Then you should increase this 1 second exponentially. It will go from 1 to 2, to 2, 4, and 4 to 8, something like that. 
                type: "exponential",
                delay: 1000
            }
        }
    )

    res.json({ response })

})

app.listen(3000, () => {
    console.log("Server is running")
})

