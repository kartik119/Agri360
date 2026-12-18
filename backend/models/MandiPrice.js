const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const MandiPrice = sequelize.define(
    'MandiPrice',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      uniqueKey: {
        type: DataTypes.STRING,
        unique: true,
        allowNull: false
      },
      crop: {
        type: DataTypes.STRING,
        allowNull: false
      },
      category: {
        type: DataTypes.STRING,
        defaultValue: 'Other'
      },
      variety: {
        type: DataTypes.STRING,
        defaultValue: 'FAQ'
      },
      grade: {
        type: DataTypes.STRING,
        defaultValue: 'FAQ'
      },
      pricePerKg: {
        type: DataTypes.FLOAT,
        allowNull: false
      },
      pricePerQuintal: {
        type: DataTypes.INTEGER,
        allowNull: false
      },
      minPricePerQuintal: {
        type: DataTypes.INTEGER,
        allowNull: false
      },
      maxPricePerQuintal: {
        type: DataTypes.INTEGER,
        allowNull: false
      },
      minPricePerKg: {
        type: DataTypes.FLOAT,
        allowNull: false
      },
      maxPricePerKg: {
        type: DataTypes.FLOAT,
        allowNull: false
      },
      market: {
        type: DataTypes.STRING,
        allowNull: false
      },
      district: {
        type: DataTypes.STRING,
        defaultValue: ''
      },
      state: {
        type: DataTypes.STRING,
        defaultValue: 'India'
      },
      arrivalDate: {
        type: DataTypes.STRING,
        defaultValue: ''
      },
      source: {
        type: DataTypes.STRING,
        defaultValue: 'Agmarknet (data.gov.in)'
      },
      syncedAt: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
      }
    },
    {
      tableName: 'MandiPrices',
      timestamps: true
    }
  );

  return MandiPrice;
};
