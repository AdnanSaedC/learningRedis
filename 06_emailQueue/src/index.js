import express from 'express'
import Redis from 'ioredis'

const app = express()

// it is a middleware nothing much
app.use(express.json())

//We normally prefer to use the data in hash type because, if you are storing an object, it allows us to do modification in an object. If we go with the normal \`set\` and \`get\` method, that will be like deleting the key and then storing the key-value pair again. If we go with \`hash set\` and \`hash\` there, it's like updation is allowed here.

const redis = new Redis(
    process.env.REDIS_URL || 'redis://localhost:6379'
)

//There are a bunch of issues which exist while using Redis as a queue. This is the raw take on what the things are which we get, and if we are going with this approach, what are the things we can see in the future? 
// The approach which we are taking in this thing is that we are going to insert the data from the right, and we are going to consume the data from the left (classic queue thing). 
// In the world of queuing, all the technical terms which are used to represent or to name each unit of work are called jobs. 
// The main issue which exists with Redis is job loss. For example, one of your workers took the job from Redis, but due to some issue, it couldn't complete the task. This is where the job loss happens, and there is no retry mechanism. That worker is gone. Another thing is that there is some sort of bottleneck that exists when you try to go with parallel workers. 

const QUEUE_NAME = 'emailQueue'

app.post('/send-email', async (req, res) => {
    const { to, subject, body } = req.body
    const data = await redis.lpush(QUEUE_NAME, JSON.stringify({ to, subject, body }))
    res.send({ message: 'Email added to queue', data })
})

app.get('/process-email', async (req, res) => {
    const job = await redis.rpop(QUEUE_NAME)
    if (!job) {
        return res.send({ message: 'No jobs in the queue' })
    }
    const { to, subject, body } = JSON.parse(job)
    res.send({ message: 'Processing email', to, subject, body })
})

app.listen(3000, () => {
    console.log("Server is running")
})

