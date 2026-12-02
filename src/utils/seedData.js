import dotenv from 'dotenv';
import connectDB from '../config/db.js';
import User from '../models/User.js';
import Doctor from '../models/Doctor.js';
import Patient from '../models/Patient.js';

dotenv.config();

const seed = async () => {
  try {
    await connectDB();

    await User.deleteMany();
    await Doctor.deleteMany();
    await Patient.deleteMany();

    await User.create({
      name: 'Admin User',
      email: 'admin@careguidebd.com',
      password: 'password123'
    });

    const doctors = await Doctor.insertMany([
      { name: 'Dr. Mahmudul Hasan', specialization: 'Cardiology', hospital: 'Square Hospital', phone: '01711000001', email: 'mahmudul@hospital.com' },
      { name: 'Dr. Nusrat Jahan', specialization: 'Neurology', hospital: 'United Hospital', phone: '01711000002', email: 'nusrat@hospital.com' },
      { name: 'Dr. Tanvir Ahmed', specialization: 'Orthopedics', hospital: 'Evercare Hospital', phone: '01711000003', email: 'tanvir@hospital.com' },
      { name: 'Dr. Farhana Yasmin', specialization: 'Pediatrics', hospital: 'Labaid Hospital', phone: '01711000004', email: 'farhana@hospital.com' },
      { name: 'Dr. Rezaul Karim', specialization: 'Dermatology', hospital: 'Popular Diagnostic', phone: '01711000005', email: 'rezaul@hospital.com' }
    ]);

    const conditions = ['Hypertension', 'Migraine', 'Fracture', 'Fever', 'Eczema', 'Diabetes'];
    const patientsData = [];

    for (let i = 1; i <= 25; i++) {
      const randomDoc = doctors[i % doctors.length];
      const daysAgo = i % 10;
      const visitDate = new Date();
      visitDate.setDate(visitDate.getDate() - daysAgo);

      patientsData.push({
        name: `Patient ${i}`,
        age: 20 + (i % 45),
        gender: i % 2 === 0 ? 'Female' : 'Male',
        phone: `018120000${i < 10 ? '0' + i : i}`,
        condition: conditions[i % conditions.length],
        doctor: randomDoc._id,
        visitDate,
        notes: 'Routine checkup and prescribed medication.'
      });
    }

    await Patient.insertMany(patientsData);

    console.log('Seed Data Inserted! Admin: admin@careguidebd.com / password123');
    process.exit();
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

seed();