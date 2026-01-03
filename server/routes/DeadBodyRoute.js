const express = require("express");
const router = express.Router();
const { DeadBody, MedicalInstitute, Doctor } = require("../models");
const { validateToken } = require("../middlewares/authMiddleware");

router.get("/", validateToken, async (req, res) => {
  try {
    /*
       SELECT d.*, m.name AS institute_name, doc.name AS entry_by_name
       FROM DeadBodies d
       JOIN MedicalInstitutes m ON d.institute_id = m.medical_institute_id
       JOIN Doctors doc ON d.entry_by = doc.doctor_id;
    */
    const deadBodies = await DeadBody.findAll({
      include: [
        {
          model: MedicalInstitute,
          attributes: ["medical_institute_id", "name"],
        },
        { model: Doctor, as: "EntryBy", attributes: ["doctor_id", "name"] },
      ],
    });

    if (!deadBodies || deadBodies.length === 0) {
      return res.status(404).json({ error: "No dead bodies found." });
    }

    res.json(deadBodies);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.post("/", validateToken, async (req, res) => {
  try {
    const deadBodyDetails = req.body;

    deadBodyDetails.entry_by = req.user.doctor_id;

    /*
       INSERT INTO DeadBodies (gender, identifying_features, dna_sequence, institute_id, entry_by)
       VALUES (<gender>, <identifying_features>, <dna_sequence>, <institute_id>, <entry_by>);
    */
    const newDeadBody = await DeadBody.create(deadBodyDetails);

    res.status(201).json({
      message: "Dead body record created successfully.",
      deadBody: newDeadBody,
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

module.exports = router;
