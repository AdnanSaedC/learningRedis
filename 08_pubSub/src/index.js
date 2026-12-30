import express from 'express'
import Redis from 'ioredis'

const app = express()

// it is a middleware nothing much
app.use(express.json())

//We normally prefer to use the data in hash type because, if you are storing an object, it allows us to do modification in an object. If we go with the normal \`set\` and \`get\` method, that will be like deleting the key and then storing the key-value pair again. If we go with \`hash set\` and \`hash\` there, it's like updation is allowed here.


// This is how this entire thing works. What happens is we create a channel, and the publisher publishes to the channel. All the subscribers that are active are there, and there are a bunch of categories in the subscriber as well. The two categories we are concerned with right now are active and inactive.

// Active subscribers constantly listen to the channel. Inactive subscribers, when they get connected to the internet or whatever the medium is, start listening to the channel, and they receive the notifications. 
const publisher = new Redis(
    process.env.REDIS_URL || 'redis://localhost:6379'
)

//In software, notification is all about sending something to the client, maybe in terms of email or whatever it is, delivering some sort of message to the user. That is all notification is. ex whatsapp in app circle notifiucation is also included here

app.post("/notification", (req, res) => {
    const { message } = req.body;
    const payload = {
        message,
        createdAt: new Date().toISOString(),
    }
    const receiverData = publisher.publish('notification-channel', JSON.stringify(payload))
    res.json({ message: "Notification sent successfully", receiverData })
})

// Pubs: up the pub refers to the publisher, and sub refers to the subscriber. 
app.listen(3000, () => {
    console.log("Server is running")
})


// Redis Pub/Sub Summary
// Channels are not created with an explicit command and are never stored persistently in Redis.

// A channel becomes active the moment the first subscriber runs SUBSCRIBE channel_name.

// The channel stays active only while at least one subscriber is listening, and Redis removes it immediately when the last subscriber unsubscribes or disconnects.

// Publishers do not create channels. Calling PUBLISH channel_name payload when no one is subscribed drops the message immediately and returns 0.

// Pattern subscriptions (PSUBSCRIBE order:*) are the one exception: Redis checks both exact channel subscribers and matching pattern subscribers, so a message can still be delivered even if no exact channel appears in PUBSUB CHANNELS.

// Because Redis Pub/Sub is strictly fire-and-forget, use Redis Streams (XADD and XREADGROUP) or BullMQ if you need messages to survive when subscribers are offlin
