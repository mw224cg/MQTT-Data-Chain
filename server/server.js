/**
 * TODO:
 * - MQTT with transport layer security
 * - Server listens to all sensor topics and saves data
 * - Server uses a database with high capacity
 * - Server is able to return data from topic to frontend on request
 * - Server is able to send commands initiated by frontend to specific sensors
 * - Server performs different action depending on message recieved in topic
 * 
 * Struktur topic:
 * uni/building/room/occupancy -> totalt antal personer i rummet
 * uni/building/room/seat -> available/unavailable
 * 
 * DB:
 * //struktur för databasen
 *
 */


//Importera frameworks
const express = require("express");
const mqtt = require("mqtt");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

const BROKER = "mqtt://172.30.128.233:1883"; //Change to TLS in later iteration
const SUBSCRIBE_TOPIC = "test";
const PUBLISH_TOPIC = "sub_test"

const client = mqtt.connect(BROKER);

let latest_data = null; //Change to database for persistancy (prob SQLite(??))

/**
 * Callback thats run when connecting to broker
 * - Subscribes the server to the SUBSCRIBE_TOPIC
 */
function on_connect_CB(){
    console.log("Connected to MQTT broker");
    client.subscribe(SUBSCRIBE_TOPIC);
}

/**
 * Callback thats run when a message is posted in a topic the server is subscribed to
 * sets latest_data to the payload of the message
 * @param {*} topic The topic that the message was posted in
 * @param {*} message The message
 */
function on_message_CB(topic, message){
    latest_data = message.toString();
    console.log("Message in topic:", topic);
    console.log("Payload:", latest_data);
}

/**
 * Returns the latest recieved message
 * @param {*} request The HTTP request
 * @param {*} result The latest recieved message
 */
function get_message(request, result){
    result.json({message: latest_data});
}


function post_message(request, result){
    const message = request.body.value;

    client.publish(PUBLISH_TOPIC, message.toString());

    result.json({status: "sent", value: message});
}

function start_server(){
    console.log("Server running on port 3000");
}

// Koppla CB

client.on("connect", on_connect_CB);
client.on("message", on_message_CB);

//Express matchar URL-endpoint + HTTP metod (GET) till callback
app.get("/api/message", get_message);
app.post("/api/publish", post_message);

app.listen(3000, start_server);
