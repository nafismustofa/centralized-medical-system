const express = require("express");
const router = express.Router();
const bcrypt = require("bcrypt");
const {
  Doctor: DoctorModel,
  DoctorWorkplace: DoctorWorkplaceModel,
} = require("../models");
const { sign } = require("jsonwebtoken");
const { validateToken } = require("../middlewares/authMiddleware");

router.get("/", validateToken, async (req, res) => {
  try {
    /*
       SELECT * FROM Doctors WHERE doctor_id = <current_user_doctor_id>;
    */
    const doctor = await DoctorModel.findOne({
      where: { doctor_id: req.user.doctor_id },
    });

    if (!doctor) {
      return res.status(404).json({ error: "Doctor not found." });
    }

    /*
       SELECT * FROM DoctorWorkplaces WHERE doctor_id = <current_user_doctor_id>;
    */
    const workplaces = await DoctorWorkplaceModel.findAll({
      where: { doctor_id: req.user.doctor_id },
    });

    const doctorJson = doctor.toJSON();
    doctorJson.DoctorWorkplaces = workplaces;

    res.json(doctorJson);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.post("/signup", async (req, res) => {
  try {
    const doctorDetails = req.body;
    const workplaces = doctorDetails.workplaces || [];

    const password = doctorDetails.password;
    const hashedPassword = await bcrypt.hash(password, 10);
    doctorDetails.password = hashedPassword;

    delete doctorDetails.doctor_id;
    delete doctorDetails.workplaces;

    /*
       INSERT INTO Doctors (name, email, password, speciality, ...) VALUES (...);
     */
    const newDoctor = await DoctorModel.create(doctorDetails);

    for (const wp of workplaces) {
      if (!wp) continue;
      if (!wp.medical_institute_id) continue;

      /*
         INSERT INTO DoctorWorkplaces (doctor_id, medical_institute_id, designation, working_hours, chamber_no)
         VALUES (...);
      */
      await DoctorWorkplaceModel.create({
        doctor_id: newDoctor.doctor_id,
        medical_institute_id: wp.medical_institute_id,
        designation: wp.designation,
        working_hours: wp.working_hours,
        chamber_no: wp.chamber_no,
      });
    }

    res
      .status(201)
      .json({ message: "Doctor created successfully.", doctor: newDoctor });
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
       SELECT * FROM Doctors WHERE email = <email>;
     */
    const doctor = await DoctorModel.findOne({ where: { email: email } });

    if (!doctor) {
      return res.status(401).json({ error: "Invalid email." });
    }

    const match = await bcrypt.compare(password, doctor.password);

    if (!match) {
      return res.status(401).json({ error: "Invalid password." });
    }

    const accessToken = sign(
      {
        doctor_id: doctor.doctor_id,
        email: doctor.email,
      },
      process.env.AUTH_SECRET
    );

    return res.json({ accessToken: accessToken });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

module.exports = router;
