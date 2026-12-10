
const express = require("express");
const path = require("path");
const fs = require("fs");
const store = require("./products.json");

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve frontend files
app.use(express.static(path.join(__dirname, "public")));

// Test API
app.get("/api/test", (req, res) => {
    res.json({ message: "Node.js backend is working!" });
});

// Get all categories
app.get("/api/categories", (req, res) => {
    res.json(store.categories);
});

// Get all products
app.get("/api/products", (req, res) => {
    res.json(store.products);
});

// Get one product by ID
app.get("/api/products/:id", (req, res) => {
    const product = store.products.find(
        item => item.id === Number(req.params.id)
    );

    if (!product) {
        return res.status(404).json({
            message: "Product not found"
        });
    }

    res.json(product);
});

// Get store settings
app.get("/api/store-settings", (req, res) => {
    res.json({
        freeShipAt: store.freeShipAt,
        shippingFee: store.shippingFee,
        coupons: store.coupons
    });
});

// Handle contact form
app.post("/api/contact", (req, res) => {
    const { name, email, phone, message } = req.body;

    if (!name || !email || !message) {
        return res.status(400).json({
            message: "Please fill in all required fields."
        });
    }

    const filePath = path.join(__dirname, "messages.json");

    let messages = [];

    if (fs.existsSync(filePath)) {
        messages = JSON.parse(fs.readFileSync(filePath, "utf8"));
    }

    messages.push({
        name,
        email,
        phone,
        message,
        date: new Date().toISOString()
    });

    fs.writeFileSync(filePath, JSON.stringify(messages, null, 2));

    res.status(201).json({
        message: "Your message was submitted successfully!"
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
module.exports = app;

if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`Server running at http://localhost:${PORT}`);
    });
}