require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.use(express.json());

const generateHeavyData = (count = 50) => {
    const categories = ['Infrastructure', 'Security', 'Database', 'AI Workflows', 'Cloud Services', 'Analytics'];
    const statuses = ['Active', 'Optimized', 'Pending', 'Warning', 'Healthy'];
    const locations = ['us-east-1', 'eu-central-1', 'ap-south-1', 'sa-east-1', 'ap-northeast-1'];

    const records = [];
    for (let i = 1; i <= count; i++) {
        records.push({
            id: `REC-${10000 + i}`,
            title: `System Metric Log #${i}`,
            category: categories[i % categories.length],
            status: statuses[i % statuses.length],
            location: locations[i % locations.length],
            throughput: `${(Math.random() * 850 + 150).toFixed(2)} MB/s`,
            latencyMs: Math.floor(Math.random() * 85 + 5),
            cpuUsage: `${(Math.random() * 60 + 20).toFixed(1)}%`,
            memoryUsage: `${(Math.random() * 70 + 25).toFixed(1)}%`,
            activeConnections: Math.floor(Math.random() * 5000 + 200),
            lastSynced: new Date(Date.now() - Math.floor(Math.random() * 10000000)).toISOString(),
            payloadHash: `0x${Math.random().toString(16).substring(2)}${Math.random().toString(16).substring(2)}`
        });
    }
    return records;
};

// Route to fetch summary and heavy dataset
app.get('/api/heavy-data', (req, res) => {
    const records = generateHeavyData(50);
    res.json({
        status: 'success',
        timestamp: new Date().toISOString(),
        totalRecords: records.length,
        summaryStats: {
            activeNodes: 142,
            globalHealthScore: 99.4,
            totalThroughputGB: 1845.8,
            avgLatencyMs: 18.5
        },
        data: records
    });
});

const PORT = process.env.PORT || 5000;
if (process.env.NODE_ENV !== 'production') {
    app.listen(PORT, () => console.log(`🚀 Backend server running on port ${PORT}`));
}

module.exports = app;