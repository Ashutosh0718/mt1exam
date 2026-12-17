# MT1-LABEXAM — Vehicle Management Web Application

## Requirements
- Node.js installed
- npm installed
- Postman (for API testing)

## Install dependencies
Open a terminal in this project folder and run:

```bash
npm install
```

## Part A: Node.js HTTP server
```bash
node httpServer.js
```
Open:
- http://localhost:3000/
- http://localhost:3000/vehicles
- http://localhost:3000/about
- http://localhost:3000/info

To add a vehicle, send `POST http://localhost:3000/add-vehicle` with Body → raw → JSON:

```json
{
  "id": 4,
  "vehicleName": "Maruti Swift",
  "vehicleNumber": "DL8CAF5030",
  "type": "Hatchback",
  "price": 750000
}
```

## Part B: Express REST API
Open a second terminal in this folder and run:

```bash
node expressApp.js
```

The Express server runs at http://localhost:4000.

| Method | URL | Purpose |
|---|---|---|
| GET | `http://localhost:4000/vehicles` | Get all vehicles |
| GET | `http://localhost:4000/vehicles/1` | Get vehicle with ID 1 |
| POST | `http://localhost:4000/vehicles` | Add a vehicle |
| PUT | `http://localhost:4000/vehicles/1` | Update vehicle with ID 1 |
| DELETE | `http://localhost:4000/vehicles/1` | Delete vehicle with ID 1 |

For POST and PUT, choose Body → raw → JSON in Postman. Example:

```json
{
  "id": 4,
  "vehicleName": "Maruti Swift",
  "vehicleNumber": "DL8CAF5030",
  "type": "Hatchback",
  "price": 750000
}
```

## Notes
- Part A uses only Node.js built-in `http` and `fs` modules.
- Part B uses Express.js and `express.json()`.
- Vehicle records are stored in JavaScript arrays, not a database.
- The two servers run independently on ports 3000 and 4000.
- Data is in memory and resets when the corresponding server restarts.
- Save your own screenshots in the `screenshots/` folder after testing.
