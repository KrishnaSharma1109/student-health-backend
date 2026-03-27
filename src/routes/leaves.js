const express = require('express');
const multer = require('multer');
const path = require('path');
const jwt = require('jsonwebtoken');

module.exports = (models) => {
  const router = express.Router();
  const UPLOAD_DIR = process.env.UPLOAD_DIR || './uploads';

  const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, UPLOAD_DIR),
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname);
      cb(null, `cert_${Date.now()}_${Math.random().toString(36).slice(2)}${ext}`);
    }
  });
  const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 }});

  function auth(req,res,next){
    const h = req.headers.authorization;
    if(!h) return res.status(401).json({error:'No token'});
    try{
      req.user = jwt.verify(h.split(' ')[1], process.env.JWT_SECRET || 'secret');
      next();
    }catch(e){ return res.status(401).json({error:'Invalid token'})}
  }

  // apply leave
  router.post('/apply', auth, upload.single('certificate'), async (req, res) => {
    try {
      const { student_id, from_date, to_date, reason } = req.body;
      if (!student_id || !from_date || !to_date) return res.status(400).json({ error: 'Missing fields' });
      const certPath = req.file ? `/uploads/${req.file.filename}` : null;
      const leave = await models.MedicalLeave.create({
        student_id,
        from_date,
        to_date,
        reason,
        certificate_path: certPath,
        status: 'pending',
        certificate_verified: false
      });
      res.json({ ok: true, leave });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Server error' });
    }
  });

  // pending leaves
  router.get('/pending', auth, async (req, res) => {
    const user = req.user;
    if (!['hod','admin','director'].includes(user.role)) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    const leaves = await models.MedicalLeave.findAll({ where: { status: 'pending' }, include: [{ model: models.Student, include: [models.User] }] });
    res.json(leaves);
  });

  // approve/reject
  router.post('/decide/:id', auth, async (req, res) => {
    const user = req.user;
    if (!['hod','admin','director'].includes(user.role)) return res.status(403).json({ error: 'Forbidden' });
    const { id } = req.params;
    const { action, certificate_verified } = req.body;
    const leave = await models.MedicalLeave.findByPk(id);
    if (!leave) return res.status(404).json({ error: 'Not found' });
    leave.status = action === 'approve' ? 'approved' : 'rejected';
    leave.certificate_verified = certificate_verified === true;
    leave.approver_id = user.id;
    await leave.save();
    res.json({ ok: true, leave });
  });

  return router;
};
