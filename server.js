const express = require('express');
const app = express();

const cors = require('cors');

app.use(cors());

app.use(express.json());

const fs = require('fs');
const path = require('path');

app.post('/add-evidence', async (req, res) => {
    const { description, fileHash, evidenceId, transaction, timestamp } = req.body;

    const date = new Date(timestamp * 1000); // multiply by 1000 to convert seconds to milliseconds
    const readable = date.toLocaleString(); // or toISOString()

    const csvRow = `${evidenceId},"${description}",${fileHash},${transaction},${readable}\n`;
    const filePath = path.join(__dirname, 'evidence_log.csv');

    // If file doesn't exist, add headers
    if (!fs.existsSync(filePath)) {
        const headers = 'Evidence ID,Description,File Hash,Transaction Hash,Timestamp\n';
        fs.writeFileSync(filePath, headers);
    }

    fs.appendFile(filePath, csvRow, (err) => {
        if (err) {
            console.error('❌ Failed to write to CSV:', err);
            return res.status(500).json({ error: 'Internal Server Error' });
        }

        console.log('✅ Evidence saved to CSV.');
        res.json({ status: 'success', message: 'Evidence saved to CSV!' });
    });
});

app.listen(3000, () => {});