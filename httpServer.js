import http from "http";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = 3000;

// In-memory vehicle records (Part A).
const vehicles = [
  {
    id: 1,
    vehicleName: "Hyundai Creta",
    vehicleNumber: "HR26AB1234",
    type: "SUV",
    price: 1500000
  },
  {
    id: 2,
    vehicleName: "Maruti Swift",
    vehicleNumber: "DL8CAF5030",
    type: "Hatchback",
    price: 750000
  },
  {
    id: 3,
    vehicleName: "Honda City",
    vehicleNumber: "UP16CD4567",
    type: "Sedan",
    price: 1200000
  }
];

function sendJson(res, statusCode, data) {
  res.writeHead(statusCode, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(data, null, 2));
}

function readRequestBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";

    req.on("data", chunk => {
      body += chunk;
      // Avoid accepting an excessively large request body.
      if (body.length > 1_000_000) {
        reject(new Error("Request body is too large"));
        req.destroy();
      }
    });

    req.on("end", () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch {
        reject(new Error("Invalid JSON"));
      }
    });

    req.on("error", reject);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
  const pathname = url.pathname;

  // GET /
  if (req.method === "GET" && pathname === "/") {
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    res.end(`<!DOCTYPE html>
<html>
<head><title>Vehicle Management</title></head>
<body>
  <h1>Welcome to Vehicle Management Application</h1>
  <p>Node.js HTTP Module practical project.</p>
  <p>Visit <a href="/vehicles">/vehicles</a>, <a href="/about">/about</a> or <a href="/info">/info</a>.</p>
</body>
</html>`);
    return;
  }

  // GET /vehicles
  if (req.method === "GET" && pathname === "/vehicles") {
    sendJson(res, 200, vehicles);
    return;
  }

  // GET /about
  if (req.method === "GET" && pathname === "/about") {
    res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Vehicle Management Application built using Node.js HTTP and FS modules.");
    return;
  }

  // GET /info - serve a static HTML file using the FS module.
  if (req.method === "GET" && pathname === "/info") {
    const filePath = path.join(__dirname, "public", "info.html");

    fs.readFile(filePath, "utf8", (err, data) => {
      if (err) {
        sendJson(res, 500, { error: "Unable to read info.html" });
        return;
      }

      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end(data);
    });
    return;
  }

  // POST /add-vehicle
  if (req.method === "POST" && pathname === "/add-vehicle") {
    try {
      const vehicle = await readRequestBody(req);
      const requiredFields = ["id", "vehicleName", "vehicleNumber", "type", "price"];
      const missingFields = requiredFields.filter(field =>
        vehicle[field] === undefined || vehicle[field] === null || vehicle[field] === ""
      );

      if (missingFields.length > 0) {
        sendJson(res, 400, {
          error: "Missing required fields",
          missingFields
        });
        return;
      }

      if (!Number.isFinite(Number(vehicle.price)) || Number(vehicle.price) <= 0) {
        sendJson(res, 400, { error: "Price must be a positive number" });
        return;
      }

      if (vehicles.some(item => item.id === vehicle.id)) {
        sendJson(res, 400, { error: "Vehicle ID already exists" });
        return;
      }

      const newVehicle = { ...vehicle, price: Number(vehicle.price) };
      vehicles.push(newVehicle);
      sendJson(res, 201, {
        message: "Vehicle added successfully",
        vehicle: newVehicle
      });
    } catch (error) {
      sendJson(res, 400, { error: error.message || "Invalid request" });
    }
    return;
  }

  // Any route not handled above.
  sendJson(res, 404, { error: "Route not found" });
});

server.listen(PORT, () => {
  console.log(`HTTP Server running at http://localhost:${PORT}`);
});
