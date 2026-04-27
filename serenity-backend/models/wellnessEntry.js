const mongoose = require('mongoose');

const WellnessSchema = new mongoose.Schema({
  userId:           { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date:             { type: Date, default: Date.now },
  sleepHours:       Number,
  studyHours:       Number,
  mood:             String,   // "happy","neutral","sad","stressed","very_stressed"
  waterIntake:      Number,
  exerciseMinutes:  Number,
  screenTime:       Number,
  stressLevel:      Number,   // 1–10
  academicPressure: Number,   // 1–10
  burnoutScore:     Number,   // calculated
}, { timestamps: true });

module.exports = mongoose.model('WellnessEntry', WellnessSchema);