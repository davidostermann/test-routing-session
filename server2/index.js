const express = require('express');
const app = express();
const PORT = 3000;

app.get('/products', (req, res) => {
  res.send('<html><body><h1>Product Page from Server2</h1></body></html>');
});

app.listen(PORT, () => {
  console.log(`Server2 is running on port ${PORT}`);
});
