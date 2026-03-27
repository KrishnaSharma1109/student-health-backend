const express = require('express');

module.exports = (models) => {
  const router = express.Router();
  const Student = models.Student;
  const User = models.User;

  // create or update student profile (assumes user exists)
  router.post('/profile', async (req, res) => {
    try {
      const { user_id, roll_no, age, gender, class_name, contact } = req.body;
      let student = await Student.findOne({ where: { user_id }});
      if (student) {
        await student.update({ roll_no, age, gender, class: class_name, contact });
      } else {
        student = await Student.create({ user_id, roll_no, age, gender, class: class_name, contact });
      }
      res.json({ ok: true, student });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Server error' });
    }
  });

  // get student by id
  router.get('/:id', async (req, res) => {
    try {
      const s = await Student.findByPk(req.params.id, { include: [User] });
      if (!s) return res.status(404).json({ error: 'Not found' });
      res.json(s);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Server error' });
    }
  });

  return router;
};
