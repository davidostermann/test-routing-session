const express = require('express');
const app = express();
const PORT = 3000;

app.get('*', (req, res) => {
  res.send('<html><body><h1>Welcome to Server1</h1></body></html>');
});

app.listen(PORT, () => {
  console.log(`Server1 is running on port ${PORT}`);
});
