require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const { Sequelize } = require('sequelize');
const path = require('path');
const fs = require('fs');

const app = express();
app.use(cors());
app.use(bodyParser.json());

const UPLOAD_DIR = process.env.UPLOAD_DIR || './uploads';
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });
app.use('/uploads', express.static(path.resolve(UPLOAD_DIR)));

const sequelize = new Sequelize(process.env.DATABASE_URL, { dialect: 'postgres', logging: false });

const { initModels } = require('./models/init');
const models = initModels(sequelize);

sequelize.sync().then(() => console.log('DB synced')).catch(e=>{ console.error('DB sync error',e); });

// Mount routes
app.use('/api/auth', require('./routes/auth')(models));
app.use('/api/students', require('./routes/students')(models));
app.use('/api/records', require('./routes/records')(models));
app.use('/api/leaves', require('./routes/leaves')(models));
app.use('/api/reports', require('./routes/reports')(models));

app.get('/ping', (req, res) => res.json({ ok: true }));

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Server started on ${PORT}`));
