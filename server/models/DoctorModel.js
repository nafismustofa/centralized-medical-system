/*
CREATE TABLE Doctors (
  doctor_id INT PRIMARY KEY AUTO_INCREMENT,
  email VARCHAR(255) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  name VARCHAR(255) NOT NULL,
  speciality VARCHAR(255) NOT NULL
);
*/

const DoctorModel = (sequelize, DataTypes) => {
  const Doctor = sequelize.define(
    "Doctor",
    {
      doctor_id: {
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
      speciality: {
        type: DataTypes.STRING,
        allowNull: false,
      },
    },
    {
      timestamps: false,
    }
  );

  Doctor.associate = (models) => {
    Doctor.hasMany(models.MedicalRecord, {
      foreignKey: "diagnosed_by",
    });

    Doctor.belongsToMany(models.MedicalInstitute, {
      through: models.DoctorWorkplace,
      foreignKey: "doctor_id",
      otherKey: "medical_institute_id",
    });
  };

  return Doctor;
};

module.exports = DoctorModel;
