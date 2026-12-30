import express from 'express'
import Redis from 'ioredis'

const app = express()

// it is a middleware nothing much
app.use(express.json())

//We normally prefer to use the data in hash type because, if you are storing an object, it allows us to do modification in an object. If we go with the normal \`set\` and \`get\` method, that will be like deleting the key and then storing the key-value pair again. If we go with \`hash set\` and \`hash\` there, it's like updation is allowed here.

const redis = new Redis(
    process.env.REDIS_URL || 'redis://localhost:6379'
)

// normal way
app.post("/user/:id/json", async (req, res) => {
    // Here, since we are storing as JSON, we are using `stringify` because we are converting it into a string. In the fetching forward, we are passing the data. We are getting the string and converting into JSON again. First, JSON to string, then string to JSON. 
    const data = await redis.set(`user:json:${req.params.id}`, JSON.stringify(req.body))
    res.json({ data })
})

app.get("/user/:id/json", async (req, res) => {
    const data = await redis.get(`user:json:${req.params.id}`)
    res.json({ data: JSON.parse(data) })
})
//One big mistake which I made was that I was using the same key-value pair for both hash and the normal set and get set, which resulted in an error. Please modify the key for both of these two things. 
// now hash

app.post("/user/:id/hash", async (req, res) => {
    const data = await redis.hset(`user:hash:${req.params.id}`, req.body)
    res.json({ data })
})

app.get("/user/:id/hash", async (req, res) => {
    const data = await redis.hgetall(`user:hash:${req.params.id}`)
    res.json({ data })
})

// get a single field from the hash
app.get("/user/:id/hash/:field", async (req, res) => {
    // Here, with `get`, we have to give the key as well as the field which we want. 
    const data = await redis.hget(`user:hash:${req.params.id}`, req.params.field)
    res.json({ data })
})

// delete a single field from the hash
app.delete("/user/:id/hash/:field", async (req, res) => {
    // This is to delete a particular field in this thing. 
    const data = await redis.hdel(`user:hash:${req.params.id}`, req.params.field)
    res.json({ data })
})

// check if a field exists in the hash
app.get("/user/:id/hash/:field/exists", async (req, res) => {
    // Here, we are checking if a specific field exists within the hash.
    const exists = await redis.hexists(`user:hash:${req.params.id}`, req.params.field)
    res.json({ exists: !!exists, value: exists })
})

app.delete("/user/:id/hash", async (req, res) => {
    // this is to delete the entire hash. If we want to delete the entire hash, we can use `del` method.And it's done in the normal way itself. 
    const data = await redis.del(`user:hash:${req.params.id}`)
    res.json({ data })
})

app.listen(3000, () => {
    console.log("Server is running")
})

