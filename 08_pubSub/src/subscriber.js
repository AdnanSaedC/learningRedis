import Redis from "ioredis";

const subscriber = new Redis("redis://localhost:6379")

subscriber.subscribe(
    'notification-channel',
    (err) => {
        if (err) {
            console.log(err)
            return;
        }
        console.log("subscribed successfully")
    }
)

subscriber.on(
    // eventName here message
    "message",
    (channel, message) => {
        console.log(`received message from ${channel}`)
        console.log(JSON.parse(message))
    }
)