import express from 'express'
import Redis from 'ioredis'

const app = express()

// it is a middleware nothing much
app.use(express.json())

const redis = new Redis(
    process.env.REDIS_URL || 'redis://localhost:6379'
)

function generateOTPKey(phone) {
    return `otp:${phone}`
}

app.post("/otp", async (req, res) => {
    const { phone } = req.body;
    const otpKey = generateOTPKey(phone);
    const otp = Math.floor(100000 + Math.random() * 900000).toString(); // Generate a 6-digit OTP
    await redis.set(otpKey, otp, "EX", 30); // Set TTL to 30 seconds
    res.json({ message: otp });
});

app.post("/otp/verify", async (req, res) => {
    const { phone, otp } = req.body;
    const otpKey = generateOTPKey(phone);
    await redis.get(otpKey, (err, result) => {
        if (err) {
            res.status(500).json({ err });
        }
        if (result === otp) {
            res.json({ message: "OTP verified successfully" });
        } else {
            res.status(400).json({ message: "Invalid OTP" });
        }
    })
})

app.get("/otp/:phone/ttl", async (req, res) => {
    const { phone } = req.params;
    // console.log(phone);
    const otpKey = generateOTPKey(phone);
    await redis.ttl(otpKey, (err, result) => {
        if (err) {
            res.status(500).json({ err });
        }
        res.json({ ttl: result });
    })
})

app.listen(3000, () => {
    console.log("Server is running")
})

// The two SMS services he mentions for sending OTPs in a real app are Twilio (which auto-transcribed as till / til in the transcript) and MSG91 (मैसेज 91 in the transcript) (08:15-08:21)
// In order to send a message in real life, you can use these two applications.
// Can store a bunch of metadata along with keys, and TTL is one of the metadata, which is indicated by EX (capital EX).
// Hey, once the TTL is expired, it shows you negative, not zero. 