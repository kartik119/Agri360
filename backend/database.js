const { Sequelize, DataTypes } = require('sequelize');

const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: './agri360.db',
  logging: false
});

const User = sequelize.define('User', {
  name: { 
    type: DataTypes.STRING, 
    allowNull: false 
  },
  email: { 
    type: DataTypes.STRING, 
    allowNull: false, 
    unique: true 
  },
  password: { 
    type: DataTypes.STRING, 
    allowNull: false 
  },
  phone: { 
    type: DataTypes.STRING 
  },
  role: { 
    type: DataTypes.STRING, 
    defaultValue: 'farmer' 
  },
  region: { 
    type: DataTypes.STRING 
  }
});

const Order = sequelize.define('Order', {
  userId: { 
    type: DataTypes.INTEGER, 
    allowNull: false,
    references: {
      model: User,
      key: 'id'
    }
  },
  productType: { 
    type: DataTypes.STRING, 
    allowNull: false 
  },
  productName: { 
    type: DataTypes.STRING, 
    allowNull: false 
  },
  quantity: { 
    type: DataTypes.INTEGER, 
    allowNull: false 
  },
  contactNumber: { 
    type: DataTypes.STRING, 
    allowNull: false 
  },
  address: { 
    type: DataTypes.STRING, 
    allowNull: false 
  },
  status: { 
    type: DataTypes.STRING, 
    defaultValue: 'pending' 
  }
});

// Define associations
Order.belongsTo(User, { foreignKey: 'userId' });
User.hasMany(Order, { foreignKey: 'userId' });

// Sync database
sequelize.sync({ alter: true });

module.exports = { sequelize, User, Order };
