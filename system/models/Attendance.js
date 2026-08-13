const mongoose = require("mongoose");

const attendanceSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  date: { type: String, required: true }, // Format: YYYY-MM-DD
  checkIn: { type: Date },
  checkOut: { type: Date },
  workHours: { type: Number, default: 0 }, // يُحسب بالساعات
  status: { type: String, enum: ["present", "absent", "late"], default: "present" },
});

// منع تكرار تسجيل حضور لنفس الموظف في نفس اليوم
attendanceSchema.index({ userId: 1, date: 1 }, { unique: true });

module.exports = mongoose.model("Attendance", attendanceSchema);
