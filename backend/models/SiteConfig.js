const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const SiteConfig = sequelize.define('SiteConfig', {
    key: {
      type: DataTypes.STRING,
      primaryKey: true,
      allowNull: false
    },
    value: {
      type: DataTypes.TEXT('long'),
      allowNull: false,
      get() {
        const raw = this.getDataValue('value');
        try {
          return raw ? JSON.parse(raw) : null;
        } catch {
          return raw;
        }
      },
      set(val) {
        this.setDataValue('value', JSON.stringify(val));
      }
    }
  }, {
    tableName: 'SiteConfigs',
    timestamps: true
  });

  return SiteConfig;
};
