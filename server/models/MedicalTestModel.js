/*
CREATE TABLE MedicalTests (
  medical_test_id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  test_type VARCHAR(255) NOT NULL
);
*/

const MedicalTestModel = (sequelize, DataTypes) => {
  const MedicalTest = sequelize.define(
    "MedicalTest",
    {
      medical_test_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        allowNull: false,
        autoIncrement: true,
      },
      name: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      test_type: {
        type: DataTypes.STRING,
        allowNull: false,
      },
    },
    {
      timestamps: false,
    }
  );

  MedicalTest.associate = (models) => {
    MedicalTest.belongsToMany(models.MedicalRecord, {
      through: models.AssignedMedicalTest,
      foreignKey: "medical_test_id",
      otherKey: "medical_record_id",
    });
  };

  return MedicalTest;
};

module.exports = MedicalTestModel;
