/*
CREATE TABLE Medicines (
  medicine_id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  type VARCHAR(255) NOT NULL,
  manufacturer VARCHAR(255) NOT NULL
);
*/

const MedicineModel = (sequelize, DataTypes) => {
  const Medicine = sequelize.define(
    "Medicine",
    {
      medicine_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        allowNull: false,
        autoIncrement: true,
      },
      name: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      type: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      manufacturer: {
        type: DataTypes.STRING,
        allowNull: false,
      },
    },
    {
      timestamps: false,
    }
  );

  Medicine.associate = (models) => {
    Medicine.belongsToMany(models.MedicalRecord, {
      through: models.Prescription,
      foreignKey: "medicine_id",
      otherKey: "medical_record_id",
    });
  };

  return Medicine;
};

module.exports = MedicineModel;
