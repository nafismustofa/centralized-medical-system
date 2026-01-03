/*
CREATE TABLE MedicalInstitutes (
  medical_institute_id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  address VARCHAR(255) NOT NULL,
  institute_type ENUM('Hospital', 'Clinic', 'Diagnostic Center') NOT NULL
);
*/

const MedicalInstituteModel = (sequelize, DataTypes) => {
  const MedicalInstitute = sequelize.define(
    "MedicalInstitute",
    {
      medical_institute_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        allowNull: false,
        autoIncrement: true,
      },
      name: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      address: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      institute_type: {
        type: DataTypes.ENUM("Hospital", "Clinic", "Diagnostic Center"),
        allowNull: false,
      },
    },
    {
      timestamps: false,
    }
  );

  MedicalInstitute.associate = (models) => {
    MedicalInstitute.belongsToMany(models.Doctor, {
      through: models.DoctorWorkplace,
      foreignKey: "medical_institute_id",
      otherKey: "doctor_id",
    });

    MedicalInstitute.hasMany(models.DeadBody, {
      foreignKey: "institute_id",
    });
  };

  return MedicalInstitute;
};

module.exports = MedicalInstituteModel;
