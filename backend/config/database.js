const mongoose = require('mongoose');

const dropLegacySurveyIndex = async () => {
  try {
    const Survey = require('../models/Survey');
    const indexes = await Survey.collection.indexes();
    const legacy = indexes.find(
      (index) => index.name === 'project_1_user_1' && index.unique
    );
    if (legacy) {
      await Survey.collection.dropIndex(legacy.name);
      console.log('Dropped legacy one-survey-per-project index');
    }
  } catch (error) {
    if (error.codeName !== 'NamespaceNotFound' && error.code !== 26) {
      console.warn('Survey index migration skipped:', error.message);
    }
  }
};

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    await dropLegacySurveyIndex();

    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error('❌ MongoDB connection error:', error.message);
    process.exit(1);
  }
};

module.exports = connectDB;
