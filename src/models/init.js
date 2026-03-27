const { DataTypes } = require('sequelize');

function initModels(sequelize) {
  const User = sequelize.define('user', {
    name: DataTypes.STRING,
    email: { type: DataTypes.STRING, unique: true },
    password_hash: DataTypes.STRING,
    role: DataTypes.STRING,
    institution: DataTypes.STRING,
    block: DataTypes.STRING
  }, { timestamps: true, underscored: true });

  const Student = sequelize.define('student', {
    roll_no: DataTypes.STRING,
    age: DataTypes.INTEGER,
    gender: DataTypes.STRING,
    class: DataTypes.STRING,
    contact: DataTypes.JSONB
  }, { timestamps: true, underscored: true });

  const HealthRecord = sequelize.define('health_record', {
    illness: DataTypes.TEXT,
    allergies: DataTypes.TEXT,
    disabilities: DataTypes.TEXT,
    treatment: DataTypes.TEXT,
    doctor_notes: DataTypes.TEXT,
    record_date: DataTypes.DATEONLY
  }, { timestamps: true, underscored: true });

  const Vaccination = sequelize.define('vaccination', {
    vaccine_name: DataTypes.STRING,
    date: DataTypes.DATEONLY,
    next_due: DataTypes.DATEONLY
  }, { timestamps: true, underscored: true });

  const Appointment = sequelize.define('appointment', {
    date: DataTypes.DATE,
    status: { type: DataTypes.STRING, defaultValue: 'pending' },
    reason: DataTypes.TEXT
  }, { timestamps: true, underscored: true });

  const MedicalLeave = sequelize.define('medical_leave', {
    from_date: DataTypes.DATEONLY,
    to_date: DataTypes.DATEONLY,
    reason: DataTypes.TEXT,
    certificate_path: DataTypes.STRING,
    certificate_verified: { type: DataTypes.BOOLEAN, defaultValue: false },
    status: { type: DataTypes.STRING, defaultValue: 'pending' }
  }, { timestamps: true, underscored: true });

  User.hasOne(Student, { foreignKey: 'user_id' });
  Student.belongsTo(User, { foreignKey: 'user_id' });

  Student.hasMany(HealthRecord, { foreignKey: 'student_id' });
  HealthRecord.belongsTo(Student, { foreignKey: 'student_id' });

  Student.hasMany(Vaccination, { foreignKey: 'student_id' });
  Vaccination.belongsTo(Student, { foreignKey: 'student_id' });

  Student.hasMany(Appointment, { foreignKey: 'student_id' });
  Appointment.belongsTo(Student, { foreignKey: 'student_id' });

  Student.hasMany(MedicalLeave, { foreignKey: 'student_id' });
  MedicalLeave.belongsTo(Student, { foreignKey: 'student_id' });

  return { sequelize, User, Student, HealthRecord, Vaccination, Appointment, MedicalLeave };
}

module.exports = { initModels };
