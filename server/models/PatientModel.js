/*
CREATE TABLE Patients (
  patient_id INT PRIMARY KEY AUTO_INCREMENT,
  email VARCHAR(255) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  name VARCHAR(255) NOT NULL,
  gender ENUM('female', 'male', 'other') NOT NULL,
  date_of_birth DATE NOT NULL,
  blood_group ENUM('N/A', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-') NOT NULL
);
*/

const PatientModel = (sequelize, DataTypes) => {
  const Patient = sequelize.define(
    "Patient",
    {
      patient_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        allowNull: false,
        autoIncrement: true,
      },
      email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        validate: {
          isEmail: true,
        },
      },
      password: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      name: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      gender: {
        type: DataTypes.ENUM("female", "male", "other"),
        allowNull: false,
      },
      date_of_birth: {
        type: DataTypes.DATEONLY,
        allowNull: false,
      },
      blood_group: {
        type: DataTypes.ENUM(
          "N/A",
          "A+",
          "A-",
          "B+",
          "B-",
          "AB+",
          "AB-",
          "O+",
          "O-"
        ),
        allowNull: false,
      },
    },
    {
      timestamps: false,
    }
  );

  Patient.associate = (models) => {
    Patient.hasMany(models.MedicalRecord, { foreignKey: "patient_id" });
  };

  return Patient;
};

module.exports = PatientModel;
