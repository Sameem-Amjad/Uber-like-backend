const mongoose = require('mongoose'); // MongoDB object modeling tool
const express = require('express'); // Framework for building web applications
const bodyParser = require('body-parser'); // Middleware to parse incoming request bodies
const app = express(); // Instantiate an Express application
require("dotenv").config(); // Load environment variables from a .env file into process.env
const MongoClient = require('mongodb').MongoClient;
app.use(bodyParser.json());

var cors = require('cors')


app.use(cors())

const port =  process.env.PORT  || 4000; // Set the port to the environment variable or default to 4002
const url = process.env.MONGO_URL; // MongoDB connection string from environment variables

const client = new MongoClient(url);
const WebSocket = require('ws');



const wss = new WebSocket.Server({ port: port });

mongoose.connect(url);

wss.on('connection', function connection(ws) {
    console.log('WebSocket client connected');
    ws.on('message', function incoming(message) {
        console.log('received: %s', message);
    });
});

const broadcastChange = (message) => {
    wss.clients.forEach(function each(client) {
        console.log(client)
        if (client.readyState === WebSocket.OPEN) {
            client.send(message);
        }
    });
};

var watchMongodb = function () {
    const user = client.db('test');
    const changeStream = user.watch();
    changeStream.on('change', next => {
        console.log("bt dabaao", next)
        broadcastChange(JSON.stringify(next)); // Broadcast change to all connected WebSocket clients
    });
};

const connection = mongoose.connection;

// Once the connection is open, log a message
connection.on('open', () => {
    console.log("Connection to DB is Successful")
    watchMongodb()
});

// Routes
app.use('/', require('./src/routes/userRoutes/userRoutes'));
app.use('/ride', require('./src/routes/driver/rideRoutes'));
app.use('/trip', require('./src/routes/tripRoutes/tripRoute'));
app.use('/vehicle', require('./src/routes/driver/vehicleRoutes'));
app.use('/admin', require('./src/routes/admin/adminRoutes'));

app.get("/", (req, res) =>{
    res.send("Unishare backend is live now");
})

app.listen(4000, () => {
    console.log("Running on port " + 4000);
});
