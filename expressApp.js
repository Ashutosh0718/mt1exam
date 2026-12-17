import express from "express";

const app = express();
const PORT = 4000;

// Middleware: parse incoming JSON request bodies.
app.use(express.json());

// In-memory sample vehicle records (Part B).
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

const requiredFields = ["id", "vehicleName", "vehicleNumber", "type", "price"];

function validateVehicle(vehicle) {
  if (!vehicle || typeof vehicle !== "object" || Array.isArray(vehicle)) {
    return "Request body must be a JSON object";
  }

  const missingFields = requiredFields.filter(field =>
    vehicle[field] === undefined || vehicle[field] === null || vehicle[field] === ""
  );

  if (missingFields.length > 0) {
    return `Missing required fields: ${missingFields.join(", ")}`;
  }

  if (!Number.isFinite(Number(vehicle.price)) || Number(vehicle.price) <= 0) {
    return "Price must be a positive number";
  }

  return null;
}

// GET /vehicles - retrieve all vehicles.
app.get("/vehicles", (req, res) => {
  res.status(200).json(vehicles);
});

// GET /vehicles/:id - retrieve one vehicle by ID.
app.get("/vehicles/:id", (req, res) => {
  const id = Number(req.params.id);
  const vehicle = vehicles.find(item => item.id === id);

  if (!vehicle) {
    return res.status(404).json({ error: "Vehicle not found" });
  }

  res.status(200).json(vehicle);
});

// POST /vehicles - add a new vehicle.
app.post("/vehicles", (req, res) => {
  const validationError = validateVehicle(req.body);

  if (validationError) {
    return res.status(400).json({ error: validationError });
  }

  const id = Number(req.body.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: "ID must be a positive integer" });
  }

  if (vehicles.some(item => item.id === id)) {
    return res.status(400).json({ error: "Vehicle ID already exists" });
  }

  const newVehicle = { ...req.body, id, price: Number(req.body.price) };
  vehicles.push(newVehicle);

  res.status(201).json({
    message: "Vehicle added successfully",
    vehicle: newVehicle
  });
});

// PUT /vehicles/:id - update an existing vehicle.
app.put("/vehicles/:id", (req, res) => {
  const id = Number(req.params.id);
  const vehicleIndex = vehicles.findIndex(item => item.id === id);

  if (vehicleIndex === -1) {
    return res.status(404).json({ error: "Vehicle not found" });
  }

  const validationError = validateVehicle(req.body);

  if (validationError) {
    return res.status(400).json({ error: validationError });
  }

  const bodyId = Number(req.body.id);
  if (!Number.isInteger(bodyId) || bodyId !== id) {
    return res.status(400).json({ error: "Body ID must match the vehicle ID in the URL" });
  }

  const updatedVehicle = { ...req.body, id, price: Number(req.body.price) };
  vehicles[vehicleIndex] = updatedVehicle;

  res.status(200).json({
    message: "Vehicle updated successfully",
    vehicle: updatedVehicle
  });
});

// DELETE /vehicles/:id - delete a vehicle.
app.delete("/vehicles/:id", (req, res) => {
  const id = Number(req.params.id);
  const vehicleIndex = vehicles.findIndex(item => item.id === id);

  if (vehicleIndex === -1) {
    return res.status(404).json({ error: "Vehicle not found" });
  }

  const deletedVehicle = vehicles.splice(vehicleIndex, 1)[0];

  res.status(200).json({
    message: "Vehicle deleted successfully",
    vehicle: deletedVehicle
  });
});

// Handle malformed JSON sent to express.json().
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({ error: "Invalid JSON" });
  }
  next(err);
});

// Handle unknown endpoints.
app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

app.listen(PORT, () => {
  console.log(`Express Server running at http://localhost:${PORT}`);
});
