const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

module.exports = (models) => {
  const router = express.Router();
  const User = models.User;

  router.post('/register', async (req, res) => {
    try {
      const { name, email, password, role, institution, block } = req.body;
      if (!email || !password) return res.status(400).json({ error: 'Missing fields' });
      const existing = await User.findOne({ where: { email }});
      if (existing) return res.status(400).json({ error: 'Email exists' });
      const hash = await bcrypt.hash(password, 10);
      const user = await User.create({ name, email, password_hash: hash, role: role || 'student', institution, block });
      res.json({ ok: true, user: { id: user.id, email: user.email, role: user.role }});
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Server error' });
    }
  });

  router.post('/login', async (req, res) => {
    try {
      const { email, password } = req.body;
      const user = await User.findOne({ where: { email }});
      if (!user) return res.status(400).json({ error: 'Invalid credentials' });
      const match = await bcrypt.compare(password, user.password_hash);
      if (!match) return res.status(400).json({ error: 'Invalid credentials' });
      const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, process.env.JWT_SECRET || 'secret', { expiresIn: '8h' });
      res.json({ ok: true, token });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Server error' });
    }
  });

  return router;
};
