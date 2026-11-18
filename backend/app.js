import express from 'express';

const app = express();
const port = 3000;

// Test endpoint for checking the backend
app.get('/api/test', (req, res) => {
  res.json({message: 'Backend is working!'});
});

app.listen(port, () => {
  console.log(`Backend server is running on http://localhost:${port}`);
});
