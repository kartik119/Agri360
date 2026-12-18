const { Sequelize } = require('sequelize');
const path = require('path');

// Create database in a stable location
const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: path.join(__dirname, '..', 'agri360_database.db'),
  logging: false,
  define: {
    freezeTableName: true,
    timestamps: true
  }
});

const db = {};
db.Sequelize = Sequelize;
db.sequelize = sequelize;

// Import models
db.User = require('./User')(sequelize);
db.Order = require('./Order')(sequelize);
db.SiteConfig = require('./SiteConfig')(sequelize);
db.MandiPrice = require('./MandiPrice')(sequelize);

// Define relationships
db.Order.belongsTo(db.User, { foreignKey: 'userId', as: 'user', onDelete: 'CASCADE' });
db.User.hasMany(db.Order, { foreignKey: 'userId', as: 'orders' });

module.exports = db;
