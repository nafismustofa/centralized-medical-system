/*
CREATE TABLE DeadBodies (
  deadbody_id INT PRIMARY KEY AUTO_INCREMENT,
  gender ENUM('female', 'male', 'unknown'),
  identifying_features VARCHAR(255),
  dna_sequence VARCHAR(255),
  institute_id INT,
  entry_by INT NOT NULL,
  FOREIGN KEY (institute_id) REFERENCES MedicalInstitutes(medical_institute_id),
  FOREIGN KEY (entry_by) REFERENCES Doctors(doctor_id)
);
*/

const DeadBodyModel = (sequelize, DataTypes) => {
  const DeadBody = sequelize.define(
    "DeadBody",
    {
      deadbody_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        allowNull: false,
        autoIncrement: true,
      },
      gender: {
        type: DataTypes.ENUM("female", "male", "unknown"),
        allowNull: true,
      },
      identifying_features: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      dna_sequence: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      institute_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      entry_by: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
    },
    {
      timestamps: false,
    }
  );

  DeadBody.associate = (models) => {
    DeadBody.belongsTo(models.MedicalInstitute, {
      foreignKey: "institute_id",
    });
    DeadBody.belongsTo(models.Doctor, {
      foreignKey: "entry_by",
      as: "EntryBy",
    });
  };

  return DeadBody;
};

module.exports = DeadBodyModel;
