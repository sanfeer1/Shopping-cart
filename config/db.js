var MongoClient = require('mongodb').MongoClient;

var state = {
    db: null
};

module.exports.connect = function (done) {
    if (state.db) return done();

    const url = process.env.MONGO_URI || 'mongodb://localhost:27017';
    const dbName = process.env.DB_NAME || 'shopping';

    const client = new MongoClient(url, { useNewUrlParser: true, useUnifiedTopology: true });

    client.connect(function(err) {
        if (err) {
            console.error("MongoDB Connection Error:", err);
            return done(err);
        }
        console.log("Connected successfully to Database:", dbName);

        const dbs = client.db(dbName);
        state.db = dbs;
        done();
    });
};

module.exports.get = function () {
    return state.db;
};