import { Worker } from "bullmq";
import { connection } from "./queue.js";


const worker = new Worker(
    // since while creating email queue we gave email as the name
    "email",
    async (job) => {
        console.log("Processing job:", job.id, job.data, job.name);
        await new Promise((resolve) => setTimeout(resolve, 1000));
        console.log("Job completed:", job.id, job.data, job.name);
    },
    { connection }
)

worker.on("completed", (job) => {
    console.log(`Job ${job.id}-${job.name}-${job.data} has completed!`);
})

worker.on("failed", (job, err) => {
    console.log(`Job ${job.id}-${job.name}-${job.data} has failed with error: ${err.message}`);
})