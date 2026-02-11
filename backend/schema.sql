-- DocSync Database Schema (PostgreSQL)
-- Matches Sequelize models. Run: psql -U postgres -d docsync -f schema.sql
-- Or: CREATE DATABASE docsync; then run this file

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- USERS
-- ============================================
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  year VARCHAR(255),
  branch VARCHAR(255),
  gender VARCHAR(255),
  age INTEGER,
  "rollNumber" VARCHAR(255) NOT NULL UNIQUE,
  address TEXT,
  phone VARCHAR(255),
  "altPhone" VARCHAR(255),
  "bloodGroup" VARCHAR(255),
  "hostelName" VARCHAR(255),
  "hostelRoom" VARCHAR(255),
  "profileImage" VARCHAR(255),
  email VARCHAR(255) NOT NULL UNIQUE,
  "passwordHash" VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'doctor', 'faculty', 'other', 'admin')),
  "roleOther" VARCHAR(255),
  "isActive" BOOLEAN NOT NULL DEFAULT true,
  "otpVerified" BOOLEAN NOT NULL DEFAULT false,
  "accountExpiry" TIMESTAMP,
  "requestedPhone" VARCHAR(255),
  "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- DOCTORS
-- ============================================
CREATE TABLE IF NOT EXISTS doctors (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  "userId" UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  specialization VARCHAR(50) NOT NULL DEFAULT 'general' CHECK (specialization IN ('cardiology', 'ortho', 'dermat', 'general')),
  online BOOLEAN NOT NULL DEFAULT false,
  slots JSONB DEFAULT '[]',
  bio TEXT,
  "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_doctors_user_id ON doctors("userId");

-- ============================================
-- APPOINTMENTS
-- ============================================
CREATE TABLE IF NOT EXISTS appointments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  "studentId" UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  "doctorId" UUID NOT NULL REFERENCES doctors(id) ON DELETE CASCADE,
  datetime TIMESTAMP NOT NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'booked' CHECK (status IN ('booked', 'completed', 'cancelled')),
  mode VARCHAR(50) NOT NULL DEFAULT 'in-person' CHECK (mode IN ('in-person', 'online')),
  "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_appointments_student_id ON appointments("studentId");
CREATE INDEX IF NOT EXISTS idx_appointments_doctor_id ON appointments("doctorId");

-- ============================================
-- PRESCRIPTIONS
-- ============================================
CREATE TABLE IF NOT EXISTS prescriptions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  "appointmentId" UUID REFERENCES appointments(id) ON DELETE SET NULL,
  "doctorId" UUID REFERENCES users(id) ON DELETE SET NULL,
  "studentId" UUID REFERENCES users(id) ON DELETE SET NULL,
  medicines JSONB DEFAULT '[]',
  notes TEXT,
  "sentToPharmacy" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_prescriptions_appointment_id ON prescriptions("appointmentId");
CREATE INDEX IF NOT EXISTS idx_prescriptions_doctor_id ON prescriptions("doctorId");
CREATE INDEX IF NOT EXISTS idx_prescriptions_student_id ON prescriptions("studentId");

-- ============================================
-- CERTIFICATES
-- ============================================
CREATE TABLE IF NOT EXISTS certificates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  "studentId" UUID REFERENCES users(id) ON DELETE SET NULL,
  "doctorId" UUID REFERENCES users(id) ON DELETE SET NULL,
  template VARCHAR(255),
  data JSONB DEFAULT '{}',
  approved BOOLEAN NOT NULL DEFAULT false,
  "verificationTimestamp" TIMESTAMP,
  "verificationDoctorId" UUID,
  "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_certificates_student_id ON certificates("studentId");
CREATE INDEX IF NOT EXISTS idx_certificates_doctor_id ON certificates("doctorId");

-- ============================================
-- MEDICINES
-- ============================================
CREATE TABLE IF NOT EXISTS medicines (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  brand VARCHAR(255),
  batch VARCHAR(255),
  expiry DATE,
  quantity INTEGER NOT NULL DEFAULT 0,
  unit VARCHAR(255),
  "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
