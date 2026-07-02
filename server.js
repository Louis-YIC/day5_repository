const { createApp } = require('./app');

const PORT = process.env.PORT || 3000;
const DB_FILE = process.env.DB_FILE || 'data.db';

const app = createApp(DB_FILE);

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
