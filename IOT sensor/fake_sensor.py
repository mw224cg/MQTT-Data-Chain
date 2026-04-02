# pip install paho-mqtt
# set up broker: 
# mosquitto wsl
# mosquitto.conf
# allow_anonymous true
# listener 1883 (öppen port -> ändra till TSL sen)


import paho.mqtt.client as mqtt
import time
import random

BROKER = "172.30.128.233"   #ip addr för wsl terminalen
PORT = 1883
TOPIC = "test"
SUBSCRIBE_TOPIC = "sub_test"

client = mqtt.Client()
client.connect(BROKER, PORT)

# Connect to MQTT broker and subscribe to TOPIC
def on_connect(client, userdata, flags, rc):
    if rc == 0:
        client.subscribe(SUBSCRIBE_TOPIC)
        print("Connected to broker")
    else:
        print("Connection failed")


# Retry connection every 5s
def on_disconnect(client, userdata, rc):
    print("Disconnected, trying to reconnect...")
    while True:
        try:
            client.reconnect()
            print("Reconnected!")
            break
        except:
            print("Reconnect failed, trying again in 5s...")
            time.sleep(5)

# Publishes message to topic
def publish_message(topic, msg):
    client.publish(topic, msg)

# Reads message from topic, performs action
def on_message(client, userdata, msg):
    message = msg.payload.decode()
    topic = msg.topic
    print("Message from topic: ", topic)
    print("Payload: ", message)


# Define callbacks
client.on_connect = on_connect
client.on_disconnect = on_disconnect
client.on_message = on_message

# Starta connection loop
client.connect(BROKER, PORT)
client.loop_start()
#client.loop_forever()

#test skicka data
time.sleep(3)
message = "IOT SENSOR STARTED : TEST MESSAGE"
publish_message(TOPIC, message)
print("Sent test message")

while True:
    time.sleep(1)
    


"""
client.connect(BROKER_IP, PORT) -> Öppna TCP anslutning mot broker
client.loop_start() -> https://eclipse.dev/paho/files/paho.mqtt.python/html/client.html
client.on_connect = Callback -> https://eclipse.dev/paho/files/paho.mqtt.python/html/client.html#paho.mqtt.client.Client.on_connect
client.on_message = Callback -> https://eclipse.dev/paho/files/paho.mqtt.python/html/client.html#paho.mqtt.client.Client.on_message
"""
