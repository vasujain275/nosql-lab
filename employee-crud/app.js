const express = require("express");
const { MongoClient } = require("mongodb");
const fs = require("fs");

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());

const client = new MongoClient(process.env.MONGODB_URI);

let db;
let employeesCollection;

client
  .connect()
  .then((client) => {
    console.log("MongoDB connected");
    db = client.db();
    employeesCollection = db.collection("employees");
  })
  .catch((err) => console.log(err));

// Init DB Endpoint
app.get("/init", async (req, res) => {
  try {
    const data = JSON.parse(fs.readFileSync("data.json", "utf8"));
    await employeesCollection.deleteMany({});
    await employeesCollection.insertMany(data);
    res.status(200).send("Database initialized successfully");
  } catch (error) {
    res.status(500).send({ message: "Error initializing database", error });
  }
});

// CRUD Operations

// Create
app.post("/employees", async (req, res) => {
  try {
    const result = await employeesCollection.insertOne(req.body);
    const insertedEmployee = { _id: result.insertedId, ...req.body };
    res.status(201).send(insertedEmployee);
  } catch (error) {
    console.log(error);
    res.status(400).send(error);
  }
});

// Read all
app.get("/employees", async (req, res) => {
  try {
    const employees = await employeesCollection.find().toArray();
    res.status(200).send(employees);
  } catch (error) {
    res.status(500).send(error);
  }
});

// Read one
app.get("/employees/:id", async (req, res) => {
  try {
    const employee = await employeesCollection.findOne({
      id: parseInt(req.params.id),
    });
    if (!employee) {
      return res.status(404).send();
    }
    res.status(200).send(employee);
  } catch (error) {
    res.status(500).send(error);
  }
});

// Update
app.put("/employees/:id", async (req, res) => {
  try {
    const result = await employeesCollection.findOneAndUpdate(
      { id: parseInt(req.params.id) },
      { $set: req.body },
      { returnDocument: "after" }
    );
    if (!result) {
      return res.status(404).send();
    }
    res.status(200).send(result);
  } catch (error) {
    res.status(400).send(error);
  }
});

// Delete
app.delete("/employees/:id", async (req, res) => {
  try {
    const result = await employeesCollection.findOneAndDelete({
      id: parseInt(req.params.id),
    });
    if (!result) {
      return res.status(404).send();
    }
    res.status(200).send(result);
  } catch (error) {
    res.status(500).send(error);
  }
});

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
