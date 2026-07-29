var MongoClient = require('mongodb').MongoClient;

var state = {
    db: null
};

module.exports.connect = function (done) {
    if (state.db) return done(null);

    const url = process.env.MONGO_URI || 'mongodb://localhost:27017';
    const dbName = process.env.DB_NAME || 'shopping';

    try {
        const client = new MongoClient(url);

        client.connect()
            .then((connectedClient) => {
                console.log("Connected successfully to Database:", dbName);
                state.db = (connectedClient && connectedClient.db) ? connectedClient.db(dbName) : client.db(dbName);
                if (done) done(null);
            })
            .catch((err) => {
                console.error("MongoDB Connection Error:", err.message || err);
                if (done) done(err);
            });
    } catch (err) {
        console.error("MongoDB Initialization Error:", err.message || err);
        if (done) done(err);
    }
};

module.exports.get = function () {
    if (!state.db) {
        throw new Error("Database not connected yet. Please check MONGO_URI string in .env / Render.");
    }
    return state.db;
};