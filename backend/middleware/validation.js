const Joi = require('joi');

const ALLOWED_EMAIL_DOMAINS = ['nitw.ac.in', 'student.nitw.ac.in', 'gmail.com'];
const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

const studentRegisterSchema = Joi.object({
  // Required
  name: Joi.string().trim().min(1).max(100).required()
    .messages({ 'string.empty': 'Full name is required' }),
  email: Joi.string().email().trim().lowercase().required()
    .custom((value) => {
      const normalized = String(value || '').toLowerCase().trim();
      const valid = ALLOWED_EMAIL_DOMAINS.some((d) => normalized.endsWith(`@${d}`));
      if (!valid) {
        throw new Error('Email must be university email (@nitw.ac.in, @student.nitw.ac.in) or Gmail (@gmail.com for testing)');
      }
      return value;
    })
    .messages({ 'string.email': 'Please enter a valid email address' }),
  password: Joi.string().min(6).max(128).required()
    .messages({ 'string.min': 'Password must be at least 6 characters' }),
  // Optional - Academic
  year: Joi.string().trim().allow('', null).valid('1', '2', '3', '4', '5', '').optional(),
  branch: Joi.string().trim().allow('', null).max(50).optional(),

  // Optional - Personal
  gender: Joi.string().trim().allow('', null).valid('Male', 'Female', 'Other', '', null).optional(),
  age: Joi.any().optional().empty('').custom((v) => {
    if (v === '' || v == null || v === undefined) return null;
    const n = parseInt(String(v), 10);
    return isNaN(n) ? null : Math.max(1, Math.min(150, n));
  }).default(null),

  // Optional - Contact (10 digits or empty)
  phone: Joi.alternatives()
    .try(
      Joi.string().allow('', null),
      Joi.string().pattern(/^[0-9]{10}$/).messages({ 'string.pattern.base': 'Phone must be 10 digits' })
    )
    .optional(),
  altPhone: Joi.alternatives()
    .try(
      Joi.string().allow('', null),
      Joi.string().pattern(/^[0-9]{10}$/).messages({ 'string.pattern.base': 'Alternative phone must be 10 digits' })
    )
    .optional(),

  // Optional - Medical
  bloodGroup: Joi.string().trim().allow('', null).valid(...BLOOD_GROUPS, '', null).optional(),

  // Optional - Residence
  hostelName: Joi.string().trim().allow('', null).max(100).optional(),
  hostelRoom: Joi.string().trim().allow('', null).max(20).optional(),
  address: Joi.string().trim().allow('', null).max(500).optional(),

  // Role - required, user selects during registration
  role: Joi.string().valid('student', 'doctor', 'faculty', 'pharmacy', 'other').required(),
  roleOther: Joi.when('role', {
    is: 'other',
    then: Joi.string().trim().min(1).max(100).required().messages({ 'string.empty': 'Please specify what category you fall under' }),
    otherwise: Joi.string().allow('', null).optional()
  }),
  rollNumber: Joi.when('role', {
    is: 'student',
    then: Joi.string().trim().min(1).max(20).required().messages({ 'string.empty': 'Roll number is required for students' }),
    otherwise: Joi.string().trim().min(0).max(20).allow('', null).optional()
  })
}).options({ stripUnknown: true });

function validate(schema) {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body);
    if (error) {
      const message = error.details[0].message;
      return res.status(400).json({ message });
    }
    req.body = value;
    next();
  };
}

module.exports = { validate, studentRegisterSchema };
