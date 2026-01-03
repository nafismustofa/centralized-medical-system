const express = require("express");
const router = express.Router();
const { MedicalInstitute: MedicalInstituteModel } = require("../models");

router.get("/", async (req, res) => {
  try {
    /*
       SELECT * FROM MedicalInstitutes;
    */
    const institutes = await MedicalInstituteModel.findAll();
    return res.json(institutes);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

module.exports = router;
