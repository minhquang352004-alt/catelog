const amqp = require("amqplib");
const config = require("../config");

let connection;
let channel;

async function connectRabbit() {
    if (connection && channel) {
        return { connection, channel };
    }

    connection = await amqp.connect(config.rabbitmq.url);
    channel = await connection.createChannel();
    await channel.assertExchange(config.rabbitmq.exchange, config.rabbitmq.exchangeType, {
        durable: true
    });

    connection.on("close", () => {
        connection = null;
        channel = null;
        setTimeout(() => connectRabbit().catch(() => {}), 3000);
    });

    connection.on("error", () => {
        connection = null;
        channel = null;
    });

    return { connection, channel };
}

async function publishEvent(eventName, payload) {
    const { channel } = await connectRabbit();
    const routingKey = `${config.rabbitmq.routingKeyPrefix}${eventName}`;
    const body = Buffer.from(JSON.stringify({ event: eventName, data: payload }));
    channel.publish(config.rabbitmq.exchange, routingKey, body, {
        contentType: "application/json",
        persistent: true
    });
}

async function closeRabbit() {
    if (channel) {
        await channel.close();
    }
    if (connection) {
        await connection.close();
    }
}

module.exports = { connectRabbit, publishEvent, closeRabbit };