const dgram = require("dgram");
const WebSocket = require("ws");

const UDP_PORT = 5005;
const WS_PORT = 8080;

// ==============================
// Create UDP Server
// ==============================
const udpServer = dgram.createSocket("udp4");

// ==============================
// Create WebSocket Server
// ==============================
const wss = new WebSocket.Server({ port: WS_PORT });

console.log("=========================================");
console.log("        IoT Gateway Server");
console.log("=========================================");
console.log(`UDP Server       : ${UDP_PORT}`);
console.log(`WebSocket Server : ws://localhost:${WS_PORT}`);
console.log("=========================================\n");

// ==============================
// WebSocket
// ==============================
wss.on("connection", (ws, req) => {
  console.log(`Dashboard Connected : ${req.socket.remoteAddress}`);
  console.log(`Current Dashboard : ${wss.clients.size}`);

  ws.send(
    JSON.stringify({
      type: "SYSTEM",
      message: "Connected to IoT Gateway",
    }),
  );

  ws.on("close", () => {
    console.log("Dashboard Disconnected");
  });
});

// ==============================
// UDP Ready
// ==============================
udpServer.on("listening", () => {
  console.log("UDP Server Ready...");
  console.log();
});

// ==============================
// Receive UDP
// ==============================
udpServer.on("message", (msg, rinfo) => {
  const rawData = msg.toString().trim();

  console.log("--------------------------------------");
  console.log("Receive UDP");
  console.log("From :", rinfo.address);
  console.log("Data :", rawData);

  //----------------------------------
  // Parse Data
  //----------------------------------

  let device = "Unknown";
  let value = 0;

  if (rawData.includes(",")) {
    const parts = rawData.split(",");

    device = parts[0].trim();
    value = parseFloat(parts[1]);
  } else {
    value = parseFloat(rawData);
  }

  console.log("Device :", device);
  console.log("Value  :", value);

  //----------------------------------
  // JSON
  //----------------------------------

  const payload = JSON.stringify({

    type:"DATA",

    device:device,

    status_value:value,

    unit:"kWh",

    time:new Date().toLocaleString()

});
  //----------------------------------
  // Broadcast
  //----------------------------------

  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(payload);
    }
  });

  console.log(`Broadcast Success (${wss.clients.size} Dashboard)`);
});

// ==============================
// Error
// ==============================
udpServer.on("error", (err) => {
  console.log(err);
});

// ==============================
// Start
// ==============================
udpServer.bind(UDP_PORT);
