const express = require('express');
const path = require('path');
const fs = require('fs').promises;

const app = express();
const PORT = process.env.PORT || 3000;

// Enable JSON body parsing for API requests
app.use(express.json());

// Explicit static route handler for the images folder
app.use('/images', express.static(path.join(__dirname, 'images')));

// Serve static files (HTML, images)
app.use(express.static(__dirname));

// API endpoint to serve e-commerce products
app.get('/api/products', async (req, res) => {
    try {
        const dataPath = path.join(__dirname, 'products.json');
        const data = await fs.readFile(dataPath, 'utf8');
        res.setHeader('Content-Type', 'application/json');
        res.send(data);
    } catch (error) {
        console.error('Error reading products database:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// API endpoint to add a new product dynamically to products.json
app.post('/api/products', async (req, res) => {
    try {
        const { name, category, price, imageUrl, affiliateUrl, description, rating, stock } = req.body;
        
        if (!name || !category || !price || !imageUrl || !affiliateUrl) {
            return res.status(400).json({ error: 'Missing required product fields (name, category, price, imageUrl, affiliateUrl)' });
        }
        
        const dataPath = path.join(__dirname, 'products.json');
        const data = await fs.readFile(dataPath, 'utf8');
        const db = JSON.parse(data);
        
        const formattedProduct = {
            id: `prod_${Date.now()}`,
            name,
            description: description || 'Elegant curated item from My Favourite Products.',
            price: parseFloat(price),
            category,
            rating: parseFloat(rating || 4.7),
            stock: parseInt(stock || 30),
            imageUrl,
            affiliateUrl
        };
        
        db.products.push(formattedProduct);
        
        await fs.writeFile(dataPath, JSON.stringify(db, null, 2), 'utf8');
        res.status(201).json({ success: true, product: formattedProduct });
    } catch (error) {
        console.error('Error appending new product:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// Wildcard route to fallback to index.html for frontend routing
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
    console.log(`Server is running at http://localhost:${PORT}`);
});
