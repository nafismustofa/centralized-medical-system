/*
CREATE TABLE Prescriptions (
  medical_record_id INT NOT NULL,
  medicine_id INT NOT NULL,
  dosage VARCHAR(255) NOT NULL,
  duration VARCHAR(255) NOT NULL,
  PRIMARY KEY (medical_record_id, medicine_id),
  FOREIGN KEY (medical_record_id) REFERENCES MedicalRecords(medical_record_id),
  FOREIGN KEY (medicine_id) REFERENCES Medicines(medicine_id)
);
*/

const PrescriptionModel = (sequelize, DataTypes) => {
  const Prescription = sequelize.define(
    "Prescription",
    {
      medical_record_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: "MedicalRecords",
          key: "medical_record_id",
        },
      },
      medicine_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: "Medicines",
          key: "medicine_id",
        },
      },
      dosage: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      duration: {
        type: DataTypes.STRING,
        allowNull: false,
      },
    },
    {
      timestamps: false,
    }
  );

  return Prescription;
};

module.exports = PrescriptionModel;
