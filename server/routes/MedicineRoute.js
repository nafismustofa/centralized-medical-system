const express = require("express");
const router = express.Router();
const { Medicine: MedicineModel } = require("../models");

router.get("/", async (req, res) => {
  try {
    /*
       SELECT * FROM Medicines;
    */
    const medicines = await MedicineModel.findAll();

    return res.json(medicines);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

module.exports = router;
