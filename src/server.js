
require("dotenv").config();

const express = require("express");
const cors = require("cors");

const { container } = require("./cosmos");

const app = express();

app.use(express.json());

const allowedOrigins = (process.env.FRONTEND_ORIGIN || "")
  .split(",")
  .map(origin => origin.trim())
  .filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    callback(new Error("Origin not allowed by CORS"));
  }
}));

// Home route
app.get("/", (req, res) => {
  res.json({
    message: "Cosmos Store Backend is running"
  });
});

// Health check
app.get("/health", (req, res) => {
  res.json({
    status: "healthy",
    service: "Cosmos Store API"
  });
});

// Get all products from Cosmos DB
app.get("/api/products", async (req, res) => {
  try {
    const query = {
      query: "SELECT * FROM c"
    };

    const { resources } = await container.items
      .query(query)
      .fetchAll();

    res.json({
      success: true,
      count: resources.length,
      products: resources
    });

  } catch (error) {
    console.error("Cosmos DB error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve products"
    });
  }
});

// Get one product
app.get("/api/products/:id", async (req, res) => {
  try {
    const id = req.params.id;

    const query = {
      query: "SELECT * FROM c WHERE c.id = @id",
      parameters: [
        {
          name: "@id",
          value: id
        }
      ]
    };

    const { resources } = await container.items
      .query(query)
      .fetchAll();

    if (resources.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Product not found"
      });
    }

    res.json({
      success: true,
      product: resources[0]
    });

  } catch (error) {
    console.error(error.message);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve product"
    });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Cosmos Store API running on port ${PORT}`);
});
