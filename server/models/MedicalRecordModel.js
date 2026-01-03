/*
CREATE TABLE MedicalRecords (
  medical_record_id INT PRIMARY KEY AUTO_INCREMENT,
  patient_id INT NOT NULL,
  diagnosed_by INT NOT NULL,
  diagnosis VARCHAR(255) NOT NULL,
  diagnosis_date DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (patient_id) REFERENCES Patients(patient_id),
  FOREIGN KEY (diagnosed_by) REFERENCES Doctors(doctor_id)
);
*/

const MedicalRecordModel = (sequelize, DataTypes) => {
  const MedicalRecord = sequelize.define(
    "MedicalRecord",
    {
      medical_record_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        allowNull: false,
        autoIncrement: true,
      },
      patient_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: "Patients",
          key: "patient_id",
        },
      },
      diagnosed_by: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: "Doctors",
          key: "doctor_id",
        },
      },
      diagnosis: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      diagnosis_date: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
    },
    {
      timestamps: false,
    }
  );

  MedicalRecord.associate = (models) => {
    MedicalRecord.belongsTo(models.Patient, {
      foreignKey: "patient_id",
    });
    MedicalRecord.belongsTo(models.Doctor, {
      foreignKey: "diagnosed_by",
    });

    MedicalRecord.belongsToMany(models.Medicine, {
      through: models.Prescription,
      foreignKey: "medical_record_id",
      otherKey: "medicine_id",
    });

    MedicalRecord.belongsToMany(models.MedicalTest, {
      through: models.AssignedMedicalTest,
      foreignKey: "medical_record_id",
      otherKey: "medical_test_id",
    });
  };

  return MedicalRecord;
};

module.exports = MedicalRecordModel;
