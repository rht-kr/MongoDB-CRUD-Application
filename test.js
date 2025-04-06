const mongoose = require('mongoose');

async function testConnection() {
  try {
    await mongoose.connect('mongodb://localhost:27017/test', {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('Connected to MongoDB successfully!');
    
    // Create a simple schema and model
    const Schema = mongoose.Schema;
    const userSchema = new Schema({ name: String });
    const User = mongoose.model('User', userSchema);
    
    // Create and save a document
    const user = new User({ name: 'Test User' });
    await user.save();
    console.log('User saved successfully!');
    
    // Find the document
    const foundUser = await User.findOne({ name: 'Test User' });
    console.log('Found user:', foundUser);
    
    await mongoose.disconnect();
  } catch (error) {
    console.error('Connection error:', error);
  }
}




testConnection();
