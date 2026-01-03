const express = require("express");
const router = express.Router();
const bcrypt = require("bcrypt");
const { Patient: PatientModel } = require("../models");
const { sign } = require("jsonwebtoken");
const { validateToken } = require("../middlewares/authMiddleware");

router.get("/", validateToken, async (req, res) => {
  try {
    /*
       SELECT * FROM Patients WHERE patient_id = <current_user_patient_id>;
    */
    const patient = await PatientModel.findOne({
      where: { patient_id: req.user.patient_id },
    });

    if (!patient) {
      return res.status(404).json({ error: "Patient not found." });
    }

    res.json(patient);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.post("/signup", async (req, res) => {
  try {
    const patientDetails = req.body;

    const password = patientDetails.password;
    const hashedPassword = await bcrypt.hash(password, 10);
    patientDetails.password = hashedPassword;

    /*
       INSERT INTO Patients (name, email, password, ...) VALUES (...);
     */
    const newPatient = await PatientModel.create(patientDetails);

    res
      .status(201)
      .json({ message: "Patient created successfully.", patient: newPatient });
  } catch (error) {
    if (error.name === "SequelizeUniqueConstraintError") {
      return res.status(400).json({ error: "Email already exists." });
    }

    return res.status(500).json({ error: error.message });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    /*
       SELECT * FROM Patients WHERE email = <email>;
     */
    const patient = await PatientModel.findOne({ where: { email: email } });

    if (!patient) {
      return res.status(401).json({ error: "Invalid email." });
    }

    const match = await bcrypt.compare(password, patient.password);

    if (!match) {
      return res.status(401).json({ error: "Invalid password." });
    }

    const accessToken = sign(
      {
        patient_id: patient.patient_id,
        email: patient.email,
      },
      process.env.AUTH_SECRET
    );

    res.json({ accessToken: accessToken });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

module.exports = router;
