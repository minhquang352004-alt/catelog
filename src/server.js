const app = require("./app");
const config = require("./config");
const { connectRabbit, closeRabbit } = require("./messaging/rabbit");

async function start() {
    await connectRabbit();
    const server = app.listen(config.port, () => {
        console.log(`Catalog service running on port ${config.port}`);
    });

    const shutdown = async() => {
        await closeRabbit();
        server.close(() => process.exit(0));
    };

    process.on("SIGINT", shutdown);
    process.on("SIGTERM", shutdown);
}

start().catch((error) => {
    console.error("Failed to start service", error);
    process.exit(1);
});