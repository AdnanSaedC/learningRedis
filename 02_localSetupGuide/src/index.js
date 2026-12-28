import mongoose from 'mongoose';
import ioredis from 'ioredis';
import express from 'express';

const app = express();

// Hey, the protocol is of Redis. Then localhost is the domain name, and 679 is the port of my computer, which is bound to the Docker port which I am using. 
const redis = new ioredis(process.env.REDIS_URL || 'redis://localhost:6379');

app.get('/redis', async (req, res) => {
    const response = await redis.ping();
    res.send(response);
})

const mongoUrl = process.env.MONGO_URL || 'mongodb://localhost:27017/redis_database';

app.get('/mongo', async (req, res) => {
    if (mongoose.connection.readyState === 0) {
        await mongoose.connect(mongoUrl);
    }

    res.send(mongoose.connection.name);
})

app.listen(3000, () => {
    console.log('Server is running on port 3000');
});