const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const app = express();
const PORT = process.env.PORT || 5000;

// Supabase Initialization
const supabase = createClient(
    process.env.SUPABASE_URL || 'your_supabase_url',
    process.env.SUPABASE_SERVICE_ROLE_KEY || 'your_supabase_key'
);

// Middleware
app.use(cors());
app.use(express.json());

// Serve static files from the current directory
app.use(express.static(__dirname));

// API Endpoints
app.get('/api/products', async (req, res) => {
    try {
        // Try to fetch from Supabase first
        const { data, error } = await supabase.from('products').select('*');

        if (error || !data || data.length === 0) {
            console.warn('Supabase fetch failed or empty, falling back to local JSON...');
            throw new Error('Local fallback required');
        }

        res.json(data);
    } catch (err) {
        // Fallback to local products.json
        const productsPath = path.join(__dirname, 'products.json');
        fs.readFile(productsPath, 'utf8', (err, data) => {
            if (err) {
                console.error('Error reading products.json:', err);
                return res.status(500).json({ error: 'Failed to load products' });
            }
            res.json(JSON.parse(data));
        });
    }
});

app.post('/api/checkout', async (req, res) => {
    const orderDetails = req.body;
    console.log('Received Order:', orderDetails);

    const orderId = 'BS-' + Math.floor(Math.random() * 100000);
    const orderDate = new Date().toISOString();

    try {
        // Log order to Supabase
        const { error } = await supabase.from('orders').insert([{
            order_id: orderId,
            customer_name: orderDetails.customer?.fullName,
            customer_email: orderDetails.customer?.email,
            items: orderDetails.items,
            total_amount: orderDetails.total,
            status: 'completed',
            created_at: orderDate
        }]);

        if (error) console.error('Error saving order to Supabase:', error);

        res.status(201).json({
            success: true,
            message: 'Order processed successfully',
            orderId: orderId,
            orderDate: orderDate
        });
    } catch (err) {
        console.error('Checkout recording failed:', err);
        // Still return success to user even if DB logging fails
        res.status(201).json({
            success: true,
            orderId: orderId,
            orderDate: orderDate
        });
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
}).on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
        console.error(`Port ${PORT} is already in use.`);
    } else {
        console.error('Server error:', err);
    }
});

