/*
CREATE TABLE AssignedMedicalTests (
  medical_record_id INT NOT NULL,
  medical_test_id INT NOT NULL,
  test_result VARCHAR(255),
  test_completed BOOLEAN NOT NULL DEFAULT FALSE,
  tested_by INT,
  tested_at DATETIME,
  PRIMARY KEY (medical_record_id, medical_test_id),
  FOREIGN KEY (medical_record_id) REFERENCES MedicalRecords(medical_record_id),
  FOREIGN KEY (medical_test_id) REFERENCES MedicalTests(medical_test_id)
);
*/

const AssignedMedicalTestModel = (sequelize, DataTypes) => {
  const AssignedMedicalTest = sequelize.define(
    "AssignedMedicalTest",
    {
      medical_record_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: "MedicalRecords",
          key: "medical_record_id",
        },
      },
      medical_test_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: "MedicalTests",
          key: "medical_test_id",
        },
      },
      test_result: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      test_completed: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      tested_by: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      tested_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },
    },
    {
      timestamps: false,
    }
  );

  return AssignedMedicalTest;
};

module.exports = AssignedMedicalTestModel;
