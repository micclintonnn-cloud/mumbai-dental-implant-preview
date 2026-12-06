const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "../../public")));

const appointmentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    treatment: { type: String, required: true, default: "Dental Implants" },
    preferredDate: { type: String, required: true },
    timeSlot: { type: String, required: true },
    notes: { type: String, default: "" },
    status: {
      type: String,
      enum: ["Pending", "Confirmed", "Completed", "Cancelled"],
      default: "Pending",
    },
    source: { type: String, default: "Website Form" },
  },
  { timestamps: true }
);

const Appointment = mongoose.model("Appointment", appointmentSchema);

function formatAppointment(doc) {
  return {
    id: doc._id.toString(),
    name: doc.name,
    phone: doc.phone,
    treatment: doc.treatment,
    preferredDate: doc.preferredDate,
    timeSlot: doc.timeSlot,
    notes: doc.notes,
    status: doc.status,
    source: doc.source,
    createdAt: doc.createdAt,
  };
}

app.get("/api/appointments", async (_req, res) => {
  const docs = await Appointment.find().sort({ createdAt: -1 });
  res.json({ appointments: docs.map(formatAppointment) });
});

app.post("/api/appointments", async (req, res) => {
  const { name, phone, treatment, preferredDate, timeSlot, notes, status, source } = req.body;
  if (!name || String(phone || "").replace(/\D/g, "").length < 10) {
    return res.status(400).json({ error: "Valid name and 10-digit phone are required." });
  }
  const doc = await Appointment.create({
    name,
    phone,
    treatment,
    preferredDate,
    timeSlot,
    notes,
    status: status || "Pending",
    source: source || "Website Form",
  });
  res.status(201).json({ appointment: formatAppointment(doc) });
});

app.patch("/api/appointments/:id", async (req, res) => {
  const doc = await Appointment.findByIdAndUpdate(
    req.params.id,
    { $set: { status: req.body.status, notes: req.body.notes } },
    { new: true, runValidators: true }
  );
  if (!doc) return res.status(404).json({ error: "Appointment not found" });
  res.json({ appointment: formatAppointment(doc) });
});

app.delete("/api/appointments/:id", async (req, res) => {
  await Appointment.findByIdAndDelete(req.params.id);
  res.json({ deletedId: req.params.id });
});

const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/mumbai_dental_clinic";
const PORT = process.env.PORT || 5000;

mongoose.connect(MONGO_URI).then(() => {
  app.listen(PORT, () => console.log(`MERN API listening on http://localhost:${PORT}`));
});
