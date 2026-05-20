require('dotenv').config();
const bcrypt = require('bcryptjs');
const sequelize = require('./config/database');
const User = require('./models/User');
const Doctor = require('./models/Doctor');
const Medicine = require('./models/Medicine');

async function seedDatabase() {
  try {
    // Connect to database
    await sequelize.authenticate();
    console.log('✓ Database connected');

    // Sync models
    await sequelize.sync({ alter: true });
    console.log('✓ Database synced');

    // Hash password
    const hashedPassword = await bcrypt.hash('password123', 10);

    // Create dummy user (skip if exists)
    let dummyUser = await User.findOne({ where: { email: 'teststudent@nitw.ac.in' } });
    if (!dummyUser) {
      dummyUser = await User.create({
      name: 'Test Student',
      email: 'teststudent@nitw.ac.in',
      rollNumber: '22CS1001',
      age: 20,
      gender: 'Male',
      year: '2nd',
      branch: 'Computer Science',
      phone: '9876543210',
      address: 'Test Address, NIT Warangal',
      bloodGroup: 'B+',
      hostelName: 'Hostel A',
      hostelRoom: '101',
      passwordHash: hashedPassword,
      role: 'student',
      isActive: true,
      otpVerified: true
      });
      console.log('\n✅ Dummy Student User Created!\n');
    } else {
      console.log('\n✅ Dummy Student already exists\n');
    }
    console.log('📧 Email: teststudent@nitw.ac.in');
    console.log('🔑 Password: password123');
    console.log('🎓 Roll Number: 22CS1001');
    console.log('👤 Name: Test Student');
    console.log('ID:', dummyUser.id);

    // Create dummy doctor user (skip if exists)
    const doctorPassword = await bcrypt.hash('docpass123', 10);
    let dummyDoctor = await User.findOne({ where: { email: 'testdoctor@nitw.ac.in' } });
    if (!dummyDoctor) {
    dummyDoctor = await User.create({
      name: 'Dr. Test Doctor',
      email: 'testdoctor@nitw.ac.in',
      rollNumber: 'DOC001',
      age: 45,
      gender: 'Male',
      passwordHash: doctorPassword,
      role: 'doctor',
      isActive: true,
      otpVerified: true
    });
      console.log('\n✅ Dummy Doctor User Created!\n');
    } else {
      console.log('✅ Dummy Doctor already exists\n');
    }
    console.log('📧 Email: testdoctor@nitw.ac.in');
    console.log('🔑 Password: docpass123');
    console.log('🩺 Role: Doctor');
    console.log('👤 Name: Dr. Test Doctor');
    console.log('ID:', dummyDoctor.id);

    // Create Doctor profile for dummy doctor (skip if exists)
    let doctorProfile = await Doctor.findOne({ where: { userId: dummyDoctor.id } });
    if (!doctorProfile) {
      doctorProfile = await Doctor.create({
        userId: dummyDoctor.id,
        specialization: 'general',
        online: true
      });
      console.log('Doctor profile created, ID:', doctorProfile.id);
    } else {
      console.log('Doctor profile already exists');
    }

    // Seed sample medicines (ignore if already exist)
    const medNames = ['Paracetamol', 'Ibuprofen', 'Amoxicillin', 'Cetirizine', 'Omeprazole'];
    const existing = await Medicine.count();
    if (existing === 0) {
    await Medicine.bulkCreate([
      { name: 'Paracetamol', brand: 'Dolo', quantity: 100, unit: 'tablet' },
      { name: 'Ibuprofen', brand: 'Brufen', quantity: 50, unit: 'tablet' },
      { name: 'Amoxicillin', brand: 'Novamox', quantity: 30, unit: 'capsule' },
      { name: 'Cetirizine', brand: 'Zyrtec', quantity: 60, unit: 'tablet' },
      { name: 'Omeprazole', brand: 'Omez', quantity: 40, unit: 'capsule' }
    ]);
      console.log('Sample medicines created');
    } else {
      console.log('Medicines already exist, skipping');
    }

    // Create dummy faculty user (skip if exists)
    const facultyPassword = await bcrypt.hash('faculty123', 10);
    let dummyFaculty = await User.findOne({ where: { email: 'faculty@nitw.ac.in' } });
    if (!dummyFaculty) {
    dummyFaculty = await User.create({
      name: 'Prof. Test Faculty',
      email: 'faculty@nitw.ac.in',
      rollNumber: 'FAC001',
      age: 45,
      gender: 'Female',
      passwordHash: facultyPassword,
      role: 'faculty',
      isActive: true,
      otpVerified: true
    });
      console.log('\n✅ Dummy Faculty User Created!\n');
    } else {
      console.log('✅ Dummy Faculty already exists\n');
    }
    console.log('📧 Email: faculty@nitw.ac.in');
    console.log('🔑 Password: faculty123');
    console.log('👨‍🏫 Role: Faculty');
    console.log('👤 Name: Prof. Test Faculty');
    console.log('ID:', dummyFaculty.id);

    // Create admin user (skip if exists)
    const adminPassword = await bcrypt.hash('admin123', 10);
    let adminUser = await User.findOne({ where: { email: 'admin@nitw.ac.in' } });
    if (!adminUser) {
    adminUser = await User.create({
      name: 'Admin',
      email: 'admin@nitw.ac.in',
      rollNumber: 'ADMIN001',
      passwordHash: adminPassword,
      role: 'admin',
      isActive: true,
      otpVerified: true
    });
      console.log('\n✅ Admin User Created!\n');
    } else {
      console.log('✅ Admin already exists\n');
    }
    console.log('📧 Email: admin@nitw.ac.in');
    console.log('🔑 Password: admin123');
    console.log('🛡️ Role: Admin');
    console.log('ID:', adminUser.id);

    // Create pharmacy user (skip if exists)
    const pharmacyPassword = await bcrypt.hash('pharmacy123', 10);
    let pharmacyUser = await User.findOne({ where: { email: 'pharmacy@nitw.ac.in' } });
    if (!pharmacyUser) {
      pharmacyUser = await User.create({
        name: 'Pharmacy',
        email: 'pharmacy@nitw.ac.in',
        rollNumber: 'PHARM001',
        passwordHash: pharmacyPassword,
        role: 'pharmacy',
        isActive: true,
        otpVerified: true
      });
      console.log('\n✅ Pharmacy User Created!\n');
    } else {
      console.log('✅ Pharmacy already exists\n');
    }
    console.log('📧 Email: pharmacy@nitw.ac.in');
    console.log('🔑 Password: pharmacy123');
    console.log('💊 Role: Pharmacy');
    console.log('ID:', pharmacyUser.id);

    console.log('\n✨ All dummy users created successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
}

seedDatabase();
