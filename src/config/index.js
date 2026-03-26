require("dotenv").config();

const config = {
    port: parseInt(process.env.PORT || "3000", 10),
    nodeEnv: process.env.NODE_ENV || "development",
    logFormat: process.env.LOG_FORMAT || "dev",
    db: {
        host: process.env.DB_HOST || "localhost",
        port: parseInt(process.env.DB_PORT || "5432", 10),
        user: process.env.DB_USER || "postgres",
        password: process.env.DB_PASSWORD || "postgres",
        database: process.env.DB_NAME || "catalog"
    },
    rabbitmq: {
        url: process.env.RABBITMQ_URL || "amqp://guest:guest@localhost:5672",
        exchange: process.env.RABBITMQ_EXCHANGE || "catalog.events",
        exchangeType: process.env.RABBITMQ_EXCHANGE_TYPE || "topic",
        routingKeyPrefix: process.env.RABBITMQ_ROUTING_KEY_PREFIX || "catalog."
    }
};

module.exports = config;