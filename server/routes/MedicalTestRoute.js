const express = require("express");
const router = express.Router();
const { MedicalTest: MedicalTestModel } = require("../models");

router.get("/", async (req, res) => {
  try {
    /*
       SELECT * FROM MedicalTests;
    */
    const medicalTests = await MedicalTestModel.findAll();

    return res.json(medicalTests);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

module.exports = router;
