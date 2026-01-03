/*
CREATE TABLE DoctorWorkplaces (
  doctor_id INT NOT NULL,
  medical_institute_id INT NOT NULL,
  designation ENUM('Physician', 'Pathologist') NOT NULL,
  working_hours VARCHAR(255) NOT NULL,
  chamber_no INT NOT NULL,
  PRIMARY KEY (doctor_id, medical_institute_id),
  FOREIGN KEY (doctor_id) REFERENCES Doctors(doctor_id),
  FOREIGN KEY (medical_institute_id) REFERENCES MedicalInstitutes(medical_institute_id)
);
*/

const DoctorWorkplaceModel = (sequelize, DataTypes) => {
  const DoctorWorkplace = sequelize.define(
    "DoctorWorkplace",
    {
      doctor_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: "Doctors",
          key: "doctor_id",
        },
      },
      medical_institute_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: "MedicialInstitutes",
          key: "medical_institute_id",
        },
      },
      designation: {
        type: DataTypes.ENUM("Physician", "Pathologist"),
        allowNull: false,
      },
      working_hours: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      chamber_no: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
    },
    {
      timestamps: false,
    }
  );

  return DoctorWorkplace;
};

module.exports = DoctorWorkplaceModel;
