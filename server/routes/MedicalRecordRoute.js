const express = require("express");
const router = express.Router();
const {
  MedicalRecord,
  Patient,
  Doctor,
  Medicine,
  Prescription,
  MedicalTest,
  AssignedMedicalTest,
} = require("../models");
const { validateToken } = require("../middlewares/authMiddleware");

router.post("/", validateToken, async (req, res) => {
  try {
    if (!req.user.doctor_id) {
      return res
        .status(403)
        .json({ error: "Only doctors can create medical records." });
    }

    const { patient_id, diagnosis } = req.body;

    /*
       SELECT * FROM Patients WHERE patient_id = <patient_id>;
     */
    const patient = await Patient.findByPk(patient_id);
    if (!patient) {
      return res.status(404).json({ error: "Patient not found." });
    }

    /*
       INSERT INTO MedicalRecords (patient_id, diagnosed_by, diagnosis, diagnosis_date)
       VALUES (...);
    */
    const medicalRecord = await MedicalRecord.create({
      patient_id: patient_id,
      diagnosed_by: req.user.doctor_id,
      diagnosis: diagnosis,
      diagnosis_date: new Date(),
    });

    const medicines = req.body.medicines;
    if (Array.isArray(medicines) && medicines.length > 0) {
      const prescriptionsToCreate = medicines.map((m) => ({
        medical_record_id: medicalRecord.medical_record_id,
        medicine_id: m.medicine_id,
        dosage: m.dosage,
        duration: m.duration,
      }));

      /*
        INSERT INTO Prescriptions (medical_record_id, medicine_id, dosage, duration)
        VALUES (...), (...), ...;
      */
      await Prescription.bulkCreate(prescriptionsToCreate);
    }

    const medical_tests = req.body.medical_tests;
    if (Array.isArray(medical_tests) && medical_tests.length > 0) {
      const testsToCreate = medical_tests.map((t) => ({
        medical_record_id: medicalRecord.medical_record_id,
        medical_test_id: t.medical_test_id,
        test_result: t.test_result || null,
        test_completed: Boolean(t.test_completed),
      }));

      /*
        INSERT INTO AssignedMedicalTests (medical_record_id, medical_test_id, test_result, test_completed)
        VALUES (...), (...), ...;
      */
      await AssignedMedicalTest.bulkCreate(testsToCreate);
    }

    res.status(201).json({
      message: "Medical record created successfully.",
      medicalRecord: medicalRecord,
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.get("/", validateToken, async (req, res) => {
  try {
    const patient_id = req.user.patient_id;

    /*
       SELECT * FROM Patients WHERE patient_id = <patient_id>;
     */
    const patient = await Patient.findByPk(patient_id);
    if (!patient) {
      return res.status(404).json({ error: "Patient not found." });
    }

    /*
       SELECT mr.*, d.name AS doctor_name, m.name AS medicine_name, t.name AS test_name
       FROM MedicalRecords mr
       JOIN Doctors d ON mr.diagnosed_by = d.doctor_id
       JOIN Prescriptions p ON p.medical_record_id = mr.medical_record_id
       JOIN Medicines m ON p.medicine_id = m.medicine_id
       JOIN AssignedMedicalTests amt ON amt.medical_record_id = mr.medical_record_id
       JOIN MedicalTests t ON amt.medical_test_id = t.medical_test_id
       WHERE mr.patient_id = <patient_id>;
     */
    const medicalRecords = await MedicalRecord.findAll({
      where: { patient_id: patient_id },
      include: [
        {
          model: Doctor,
          attributes: ["doctor_id", "name", "speciality"],
        },
        {
          model: Medicine,
          attributes: ["medicine_id", "name", "manufacturer"],
          through: { attributes: ["dosage", "duration"] },
        },
        {
          model: MedicalTest,
          attributes: ["medical_test_id", "name", "test_type"],
          through: {
            attributes: [
              "test_result",
              "test_completed",
              "tested_by",
              "tested_at",
            ],
          },
        },
      ],
    });

    try {
      await Promise.all(
        medicalRecords.map(async (rec) => {
          if (!rec.MedicalTests) return;
          await Promise.all(
            rec.MedicalTests.map(async (mt) => {
              const through =
                mt.AssignedMedicalTest || mt.AssignedMedicalTests || {};
              if (through && through.tested_by) {
                const tester = await Doctor.findByPk(through.tested_by);
                if (tester) {
                  through.tested_by_name = tester.name;
                }
              }
              return null;
            })
          );
        })
      );
    } catch (e) {
      console.error("Unable to attach tester names:", e.message);
    }

    res.json(medicalRecords);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.get("/patient/:id", validateToken, async (req, res) => {
  try {
    if (!req.user.doctor_id) {
      return res
        .status(403)
        .json({ error: "Only doctors can view patient records." });
    }

    const patient_id = Number(req.params.id);
    const patient = await Patient.findByPk(patient_id);
    if (!patient) return res.status(404).json({ error: "Patient not found." });

    const medicalRecords = await MedicalRecord.findAll({
      where: { patient_id: patient_id },
      include: [
        {
          model: Doctor,
          attributes: ["doctor_id", "name", "speciality"],
        },
        {
          model: Medicine,
          attributes: ["medicine_id", "name", "manufacturer"],
          through: { attributes: ["dosage", "duration"] },
        },
        {
          model: MedicalTest,
          attributes: ["medical_test_id", "name", "test_type"],
          through: {
            attributes: [
              "test_result",
              "test_completed",
              "tested_by",
              "tested_at",
            ],
          },
        },
      ],
    });

    return res.json(medicalRecords);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.put(
  "/test/:medical_record_id/:medical_test_id",
  validateToken,
  async (req, res) => {
    try {
      if (!req.user.doctor_id) {
        return res
          .status(403)
          .json({ error: "Only doctors can update test results." });
      }

      const { medical_record_id, medical_test_id } = req.params;
      const { test_result } = req.body;

      /*
        UPDATE AssignedMedicalTests
        SET test_result = <test_result>,
            test_completed = true,
            tested_by = <doctor_id>,
            tested_at = <current_timestamp>
        WHERE medical_record_id = <medical_record_id> AND medical_test_id = <medical_test_id>;
      */
      const assigned = await AssignedMedicalTest.findOne({
        where: { medical_record_id, medical_test_id },
      });

      if (!assigned) {
        return res.status(404).json({ error: "Assigned test not found." });
      }

      assigned.test_result = test_result || assigned.test_result;
      assigned.test_completed = true;
      assigned.tested_by = req.user.doctor_id;
      assigned.tested_at = Date.now();

      await assigned.save();

      return res.json({ message: "Test updated.", assigned });
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }
);

module.exports = router;
