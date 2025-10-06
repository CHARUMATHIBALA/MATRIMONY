const mongoose = require('mongoose');
require('dotenv').config();
const User = require('./models/User');
const Testimonial = require('./models/Testimonial');
const bcrypt = require('bcryptjs');

mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/matrimony', { 
  useNewUrlParser: true, 
  useUnifiedTopology: true 
})
.then(async () => {
  console.log('🌱 Seeding database...');
  
  // Clear existing data
    await User.deleteMany({});
    await Testimonial.deleteMany({});
  
  const adminPass = await bcrypt.hash('admin123', 10);
  const userPass = await bcrypt.hash('pass123', 10);
  
  const users = [
    // Admin user
    { 
      name: 'Admin', 
      age: 35, 
      gender: 'male',
      email: 'admin@site.test', 
      password: adminPass, 
      isAdmin: true, 
      location: 'Mumbai',
      occupation: 'Administrator',
      education: 'MBA',
      religion: 'Hindu',
      bio: 'Platform administrator'
    },
    
    // Female users (Brides)
    { 
      name: 'Priya Sharma', 
      age: 26, 
      gender: 'female',
      email: 'priya@test.com', 
      password: userPass, 
      location: 'Delhi', 
      occupation: 'Software Engineer', 
      education: 'B.Tech Computer Science',
      religion: 'Hindu',
      caste: 'Brahmin',
      height: '5\'4"',
      maritalStatus: 'single',
      motherTongue: 'Hindi',
      bio: 'Family-oriented software engineer who loves cooking and reading. Looking for a caring and understanding life partner.',
      income: '8-12 Lakhs'
    },
    { 
      name: 'Anita Reddy', 
      age: 28, 
      gender: 'female',
      email: 'anita@test.com', 
      password: userPass, 
      location: 'Hyderabad', 
      occupation: 'Doctor', 
      education: 'MBBS',
      religion: 'Hindu',
      caste: 'Reddy',
      height: '5\'3"',
      maritalStatus: 'single',
      motherTongue: 'Telugu',
      bio: 'Dedicated doctor with a passion for helping others. Enjoys classical music and dancing.',
      income: '12-15 Lakhs'
    },
    { 
      name: 'Sakshi Patel', 
      age: 25, 
      gender: 'female',
      email: 'sakshi@test.com', 
      password: userPass, 
      location: 'Ahmedabad', 
      occupation: 'Teacher', 
      education: 'M.Ed',
      religion: 'Hindu',
      caste: 'Patel',
      height: '5\'2"',
      maritalStatus: 'single',
      motherTongue: 'Gujarati',
      bio: 'Passionate teacher who believes in nurturing young minds. Loves traveling and photography.',
      income: '4-6 Lakhs'
    },
    { 
      name: 'Kavya Nair', 
      age: 27, 
      gender: 'female',
      email: 'kavya@test.com', 
      password: userPass, 
      location: 'Kochi', 
      occupation: 'Chartered Accountant', 
      education: 'CA',
      religion: 'Hindu',
      caste: 'Nair',
      height: '5\'5"',
      maritalStatus: 'single',
      motherTongue: 'Malayalam',
      bio: 'Detail-oriented CA with a love for numbers and precision. Enjoys classical dance and yoga.',
      income: '10-15 Lakhs'
    },
    
    // Male users (Grooms)
    { 
      name: 'Rahul Kumar', 
      age: 30, 
      gender: 'male',
      email: 'rahul@test.com', 
      password: userPass, 
      location: 'Bangalore', 
      occupation: 'Product Manager', 
      education: 'MBA',
      religion: 'Hindu',
      caste: 'Brahmin',
      height: '5\'10"',
      maritalStatus: 'single',
      motherTongue: 'Hindi',
      bio: 'Tech-savvy product manager with a passion for innovation. Loves trekking and adventure sports.',
      income: '15-20 Lakhs'
    },
    { 
      name: 'Arjun Singh', 
      age: 32, 
      gender: 'male',
      email: 'arjun@test.com', 
      password: userPass, 
      location: 'Pune', 
      occupation: 'Civil Engineer', 
      education: 'B.Tech Civil',
      religion: 'Hindu',
      caste: 'Rajput',
      height: '6\'0"',
      maritalStatus: 'single',
      motherTongue: 'Hindi',
      bio: 'Experienced civil engineer working on infrastructure projects. Enjoys cricket and music.',
      income: '12-18 Lakhs'
    },
    { 
      name: 'Vikram Joshi', 
      age: 29, 
      gender: 'male',
      email: 'vikram@test.com', 
      password: userPass, 
      location: 'Jaipur', 
      occupation: 'Business Analyst', 
      education: 'MBA Finance',
      religion: 'Hindu',
      caste: 'Brahmin',
      height: '5\'9"',
      maritalStatus: 'single',
      motherTongue: 'Hindi',
      bio: 'Analytical thinker with a strategic mindset. Passionate about finance and investment.',
      income: '10-14 Lakhs'
    },
    { 
      name: 'Aditya Gupta', 
      age: 31, 
      gender: 'male',
      email: 'aditya@test.com', 
      password: userPass, 
      location: 'Chennai', 
      occupation: 'Software Architect', 
      education: 'M.Tech',
      religion: 'Hindu',
      caste: 'Gupta',
      height: '5\'11"',
      maritalStatus: 'single',
      motherTongue: 'Hindi',
      bio: 'Senior software architect with expertise in cloud technologies. Loves chess and reading.',
      income: '18-25 Lakhs'
    }
  ];
  
  // Insert users
  const insertedUsers = await User.insertMany(users);
  console.log(`✅ Created ${insertedUsers.length} users`);
  
  // Create testimonials
  const testimonials = [
    { 
      name: 'Priya & Rahul', 
      story: 'We found each other through this amazing platform! Our families are so happy, and we\'re getting married next month. Thank you for bringing us together!', 
      photo: null,
      userId: insertedUsers[1]._id // Priya's ID
    },
    { 
      name: 'Anita & Vikram', 
      story: 'What started as a simple conversation turned into a beautiful relationship. We connected over our shared values and dreams. Couldn\'t be happier!', 
      photo: null,
      userId: insertedUsers[2]._id // Anita's ID
    },
    { 
      name: 'Kavya & Aditya', 
      story: 'This platform made it so easy to find someone who truly understands me. We\'re planning our engagement ceremony soon. Highly recommended!', 
      photo: null,
      userId: insertedUsers[4]._id // Kavya's ID
    }
  ];
  
  await Testimonial.insertMany(testimonials);
  console.log(`✅ Created ${testimonials.length} testimonials`);
  
  console.log('\n🎉 Database seeded successfully!');
  console.log('\n📋 Login Credentials:');
  console.log('👑 Admin: admin@site.test / admin123');
  console.log('👤 Users: priya@test.com / pass123 (and others)');
  console.log('\n🚀 You can now start the application!');
  
  process.exit(0);
})
.catch(e => { 
  console.error('❌ Seeding failed:', e); 
  process.exit(1); 
});
