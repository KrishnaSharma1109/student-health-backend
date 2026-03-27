const express = require('express');
const jwt = require('jsonwebtoken');

module.exports = (models) => {
  const router = express.Router();
  const HealthRecord = models.HealthRecord;

  function auth(req,res,next){
    const h = req.headers.authorization;
    if(!h) return res.status(401).json({error:'No token'});
    try{
      req.user = jwt.verify(h.split(' ')[1], process.env.JWT_SECRET || 'secret');
      next();
    }catch(e){ return res.status(401).json({error:'Invalid token'})}
  }

  // add health record
  router.post('/add', auth, async (req, res) => {
    try {
      const { student_id, illness, allergies, disabilities, treatment, doctor_notes, record_date } = req.body;
      const rec = await HealthRecord.create({ student_id, illness, allergies, disabilities, treatment, doctor_notes, record_date });
      res.json({ ok: true, rec });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Server error' });
    }
  });

  // get records for a student
  router.get('/student/:id', auth, async (req, res) => {
    try {
      const recs = await HealthRecord.findAll({ where: { student_id: req.params.id }});
      res.json(recs);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Server error' });
    }
  });

  return router;
};
