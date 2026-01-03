const express = require("express");
const cors = require("cors");
require("dotenv").config();

const PORT = process.env.PORT;

const app = express();
const db = require("./models");

// Middlewares
app.use(express.json());
app.use(cors());

// Routes
const patientRoute = require("./routes/PatientRoute");
const doctorRoute = require("./routes/DoctorRoute");
const medicalRecordRoute = require("./routes/MedicalRecordRoute");
const medicineRoute = require("./routes/MedicineRoute");
const medicalTestRoute = require("./routes/MedicalTestRoute");
const medicalInstituteRoute = require("./routes/MedicalInstituteRoute");
const deadBodyRoute = require("./routes/DeadBodyRoute");

// Use Routes
app.use("/patient", patientRoute);
app.use("/doctor", doctorRoute);
app.use("/medicalrecord", medicalRecordRoute);
app.use("/medicine", medicineRoute);
app.use("/medicaltest", medicalTestRoute);
app.use("/medicalinstitute", medicalInstituteRoute);
app.use("/deadbody", deadBodyRoute);

db.sequelize.sync().then(() => {
  app.listen(PORT, () => {
    console.log(`[+] Server running on port ${PORT}`);
  });
});
