/**
 * TODO:
 * - MQTT with transport layer security
 * - Server listens to all sensor topics and saves data
 * - Server uses a database with high capacity
 * - Server is able to return data from topic to frontend on request
 * - Server is able to send commands initiated by frontend to specific sensors
 * - Server performs different action depending on message recieved in topic
 * - For saving data: old entries removed -> summaries saved instead
 * 
 * https://docs.aws.amazon.com/whitepapers/latest/designing-mqtt-topics-aws-iot-core/mqtt-design-best-practices.html#:~:text=In%20%EE%80%80IoT%EE%80%81%20applications,%20command%20%EE%80%80topics%EE%80%81%20are
 * 
 * Struktur topic:
 * uni/building/room/sensor: -> { 
 * seats:{
    "seat1": 0,
    "seat2": 1
    }
  "occupancy": 12,
  "temperature": 23.2,
  "timestamp" : 2026-04-02:180010
}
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
const SUBSCRIBE_TOPIC = "uni/#";
const PUBLISH_TOPIC = "sub_test"

const client = mqtt.connect(BROKER);

let latest_sensor_data = {}; //Change to database for persistancy (prob SQLite(??))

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
    const payload = message.toString();

    try{
        latest_sensor_data[topic] = JSON.parse(payload);
    } catch (error) {
        latest_sensor_data[topic] = payload;
    }
    console.log("Message in topic:", topic);
    console.log("Stored data: ", latest_sensor_data[topic]);
}

/**
 * Returns the latest recieved message as:
 * HTTP/1.1 200 OK
 * Content-Type: application/json
 * {"message": "value"}
 * 
 * HTTP request made from frontend as:
 * fetch("http://IP of server:port/api/url").then(res => res.json())
 * 
 * GET /api/topic/uni/building1/roomA/sensor1
 * 
 * @param {*} request The HTTP request
 * @param {*} result The latest recieved message
 * 
 */
function get_message(request, response){
    response.json({message: latest_data});
}

function get_topic_data(request, response){
    const topic = request.params[0];

    if(!latest_sensor_data[topic]){
        return response.status(404).json({error: "No data for this topic"})
    }

    response.json({
        topic: topic,
        data: latest_sensor_data[topic]
    });
}

/**
 * ex: 
 * POST /api/publish
 * Body:
 * {
 * "topic": "uni/building1/roomA/sensor1",
 * "value": {...}
 * }
 * 
 * @param {*} request 
 * @param {*} result 
 */

function publish_to_topic(request, response){
    const topic = request.body.topic;
    const value = request.body.value;

    if (!topic || !value) {
        return response.status(400).json({
            error: "Missing topic or value"
        });
    }

    const message = JSON.stringify(value);

    client.publish(topic, message);

    response.json({
        status: "sent",
        topic: topic,
        value: value
    });

}


function post_message(request, response){
    const message = request.body.value;

    client.publish(PUBLISH_TOPIC, message.toString());

    response.json({status: "sent", value: message});
}

function start_server(){
    console.log("Server running on port 3000");
}

// Koppla CB

client.on("connect", on_connect_CB);
client.on("message", on_message_CB);

//Express matchar URL-endpoint + HTTP metod (GET/POST) till callback
app.get("/api/topic/*", get_topic_data);
app.post("/api/publish", publish_to_topic);

app.listen(3000, start_server);
