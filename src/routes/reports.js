const express = require('express');

module.exports = (models) => {
  const router = express.Router();
  const sequelize = models.sequelize;

  router.get('/health-summary', async (req, res) => {
    const query = `
      SELECT u.institution, u.block,
        COUNT(DISTINCT s.id) as student_count,
        COUNT(hr.id) as health_issue_count,
        COUNT(ml.id) as leave_count
      FROM students s
      LEFT JOIN users u ON s.user_id = u.id
      LEFT JOIN health_records hr ON hr.student_id = s.id
      LEFT JOIN medical_leaves ml ON ml.student_id = s.id
      GROUP BY u.institution, u.block
      ORDER BY u.institution, u.block;
    `;
    try {
      const [results] = await sequelize.query(query);
      res.json(results);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Server error' });
    }
  });

  return router;
};
