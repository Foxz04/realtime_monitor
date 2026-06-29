import socket
import random
import time

SERVER_IP = "127.0.0.1"
SERVER_PORT = 5005

sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)

print("==============================")
print(" UDP Sensor Simulation")
print("==============================")

try:

    while True:

        value = random.randint(1,100)

        payload = f"PM2230,{value}"

        sock.sendto(payload.encode(),(SERVER_IP,SERVER_PORT))

        print("Send ->",payload)

        time.sleep(1)

except KeyboardInterrupt:

    print("\nStop Sender")

finally:

    sock.close()