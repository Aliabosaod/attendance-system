const express = require("express");
const router = express.Router();
const Attendance = require("../models/Attendance");

// 1. تسجيل الحضور (Check-In)
router.post("/check-in", async (req, res) => {
  try {
    const { userId } = req.body;
    const today = new Date().toISOString().split("T")[0]; // صيغة YYYY-MM-DD

    // التحقق ممّا إذا كان قد سجل حضوراً اليوم
    let record = await Attendance.findOne({ userId, date: today });
    if (record) {
      return res.status(400).json({ message: "لقد قمت بتسجيل الحضور اليوم بالفعل!" });
    }

    record = new Attendance({
      userId,
      date: today,
      checkIn: new Date(),
      status: "present",
    });

    await record.save();
    res.status(201).json({ message: "تم تسجيل الحضور بنجاح", record });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 2. تسجيل الانصراف (Check-Out)
router.post("/check-out", async (req, res) => {
  try {
    const { userId } = req.body;
    const today = new Date().toISOString().split("T")[0];

    const record = await Attendance.findOne({ userId, date: today });
    if (!record) {
      return res.status(404).json({ message: "لم يتم العثور على سجل حضور لهذا اليوم!" });
    }

    if (record.checkOut) {
      return res.status(400).json({ message: "لقد قمت بتسجيل الانصراف بالفعل!" });
    }

    record.checkOut = new Date();

    // حساب عدد ساعات العمل (فرق التوقيت بالملي ثانية / 3600000)
    const diffMs = record.checkOut - record.checkIn;
    record.workHours = parseFloat((diffMs / (1000 * 60 * 60)).toFixed(2));

    await record.save();
    res.status(200).json({ message: "تم تسجيل الانصراف بنجاح", record });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 3. التقرير الشهري لموظف معين للطباعة (Monthly Report)
router.get("/report", async (req, res) => {
  try {
    const { userId, year, month } = req.query; // مثال: ?userId=xxx&year=2026&month=08

    if (!userId || !year || !month) {
      return res.status(400).json({ message: "يرجى تقديم userId و year و month" });
    }

    // بناء نطاق التاريخ للشهر المطلوب (مثلاً: 2026-08-01 إلى 2026-08-31)
    const startDate = `${year}-${month.padStart(2, "0")}-01`;
    const endDate = `${year}-${month.padStart(2, "0")}-31`;

    const records = await Attendance.find({
      userId,
      date: { $gte: startDate, $lte: endDate },
    }).sort({ date: 1 });

    // حساب مجموع الساعات للأيام التي تم العمل فيها
    const totalHours = records.reduce((sum, item) => sum + (item.workHours || 0), 0);

    res.status(200).json({
      month: `${year}-${month}`,
      totalDaysPresent: records.length,
      totalHours: parseFloat(totalHours.toFixed(2)),
      records,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
