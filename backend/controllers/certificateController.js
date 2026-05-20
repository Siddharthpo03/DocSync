const Certificate = require('../models/Certificate');
const User = require('../models/User');
const Doctor = require('../models/Doctor');
const PDFDocument = require('pdfkit');
const { sendCertificateEmail } = require('../utils/email');

const TEMPLATE_LABELS = {
  sick_leave: 'Sick Leave Certificate',
  fitness: 'Fitness Certificate',
  medical_leave: 'Medical Leave Certificate',
  bonafide: 'Bonafide (Medical)',
  default: 'General Certificate'
};

exports.listForUser = async (req, res) => {
  const certs = await Certificate.findAll({
    where: { studentId: req.user.id },
    include: [{ model: User, as: 'doctor', attributes: ['name'] }],
    order: [['createdAt', 'DESC']]
  });
  res.json(certs);
};

exports.listForDoctor = async (req, res) => {
  const doctor = await Doctor.findOne({ where: { userId: req.user.id } });
  if (!doctor) return res.json([]);
  const certs = await Certificate.findAll({
    where: { doctorId: doctor.userId },
    include: [{ model: User, as: 'student', attributes: ['id', 'name', 'email', 'rollNumber'] }],
    order: [['createdAt', 'DESC']]
  });
  res.json(certs);
};

exports.request = async (req, res) => {
  const { doctorId, template, data } = req.body;
  if (!doctorId) return res.status(400).json({ message: 'Select a doctor to request from' });
  const cert = await Certificate.create({
    studentId: req.user.id,
    doctorId,
    template: template || 'default',
    data: data || {},
    approved: false
  });
  res.json(cert);
};

exports.approve = async (req, res) => {
  const cert = await Certificate.findByPk(req.params.id, {
    include: [
      { model: User, as: 'doctor', attributes: ['name'] },
      { model: User, as: 'student', attributes: ['id', 'name', 'email', 'rollNumber'] }
    ]
  });
  if (!cert) return res.status(404).json({ message: 'Certificate not found' });
  const doctor = await Doctor.findOne({ where: { userId: req.user.id } });
  if (!doctor || cert.doctorId !== doctor.userId) {
    return res.status(403).json({ message: 'Not authorized to approve this certificate' });
  }
  cert.approved = true;
  cert.verificationTimestamp = new Date();
  cert.verificationDoctorId = req.user.id;
  await cert.save();
  res.json({ message: 'Certificate approved', certificate: cert });
};

exports.listForAdmin = async (req, res) => {
  const certs = await Certificate.findAll({
    where: { approved: true },
    include: [
      { model: User, as: 'doctor', attributes: ['id', 'name'] },
      { model: User, as: 'student', attributes: ['id', 'name', 'email', 'rollNumber'] }
    ],
    order: [['createdAt', 'DESC']]
  });
  res.json(certs);
};

function generateCertificatePDF(cert) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', margin: 60, autoFirstPage: true });
    const chunks = [];
    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    const margin = 60;
    const pageWidth = doc.page.width - 2 * margin;

    // Outer border
    doc.rect(margin - 8, margin - 8, pageWidth + 16, doc.page.height - 2 * margin - 40).stroke('#1a237e');

    // Inner decorative line
    doc.moveTo(margin, margin + 8).lineTo(doc.page.width - margin, margin + 8).stroke('#1a237e');
    doc.moveTo(margin, doc.page.height - margin - 60).lineTo(doc.page.width - margin, doc.page.height - margin - 60).stroke('#1a237e');

    // Letterhead
    doc.fontSize(11).fillColor('#37474f').text('NATIONAL INSTITUTE OF TECHNOLOGY WARANGAL', margin, margin + 20, { align: 'center', width: pageWidth });
    doc.fontSize(14).fillColor('#1a237e').text('HEALTH CENTRE', margin, doc.y + 2, { align: 'center', width: pageWidth });
    doc.fontSize(9).fillColor('#64748b').text('Telangana - 506004  •  health@nitw.ac.in', margin, doc.y + 4, { align: 'center', width: pageWidth });
    doc.moveDown(1.5);

    // Certificate number
    const certRef = (cert.id || '').substring(0, 8).toUpperCase();
    doc.fontSize(9).fillColor('#64748b').text(`Ref: MC/${certRef}`, margin, doc.y, { align: 'right', width: pageWidth });
    doc.moveDown(1);

    // Title
    const title = TEMPLATE_LABELS[cert.template] || cert.template || 'Medical Certificate';
    doc.fontSize(18).fillColor('#1a237e').text(title.toUpperCase(), margin, doc.y, { align: 'center', width: pageWidth });
    doc.moveDown(1.5);

    // Body
    doc.fontSize(11).fillColor('#1e293b');
    const studentName = cert.student?.name || 'the student';
    const rollNo = cert.student?.rollNumber || '—';
    const issueDate = cert.createdAt ? new Date(cert.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : '—';

    doc.text('This is to certify that', margin, doc.y, { width: pageWidth });
    doc.moveDown(0.5);
    doc.font('Helvetica-Bold').text(studentName, margin, doc.y, { continued: true });
    doc.font('Helvetica').text(` (Roll No: ${rollNo}), a bonafide student of this Institute,`, { width: pageWidth });
    doc.moveDown(0.5);

    const reason = cert.data?.reason || cert.data?.remarks || '';
    if (cert.template === 'fitness') {
      doc.text('has been medically examined and is FIT to participate in academic and extracurricular activities.', margin, doc.y, { width: pageWidth });
      if (reason) { doc.moveDown(0.5); doc.text(`Remarks: ${reason}`, margin, doc.y, { width: pageWidth }); }
    } else if (cert.template === 'bonafide') {
      doc.text('is a bonafide student of this Institute and has been under medical care at this Health Centre.', margin, doc.y, { width: pageWidth });
      if (reason) { doc.moveDown(0.5); doc.text(`Details: ${reason}`, margin, doc.y, { width: pageWidth }); }
    } else if (cert.data?.days) {
      doc.text(`has been granted medical leave for ${cert.data.days} day(s) on medical grounds.`, margin, doc.y, { width: pageWidth });
      if (reason) { doc.moveDown(0.5); doc.text(`Reason: ${reason}`, margin, doc.y, { width: pageWidth }); }
    } else {
      doc.text('has been examined at this Health Centre. ' + (reason ? `Reason: ${reason}` : 'The above particulars are verified.'), margin, doc.y, { width: pageWidth });
    }
    doc.moveDown(0.5);
    doc.text('This certificate is issued for official purposes.', margin, doc.y, { width: pageWidth });
    doc.moveDown(2);

    // Issuing authority block
    doc.fontSize(10).fillColor('#1e293b');
    doc.text(`Date: ${issueDate}`, margin, doc.y);
    doc.moveDown(1.5);
    doc.font('Helvetica-Bold').text(`Dr. ${cert.doctor?.name || '—'}`, margin, doc.y);
    doc.font('Helvetica').fontSize(9).fillColor('#64748b').text('Medical Officer', margin, doc.y + 2);
    doc.text('NIT Warangal Health Centre', margin, doc.y + 2);
    doc.moveDown(1);

    // Verification footer
    doc.fontSize(8).fillColor('#94a3b8').text('This is a digitally issued certificate. For verification, contact the Health Centre.', margin, doc.page.height - margin - 45, { align: 'center', width: pageWidth });
    doc.text('DocSync HMS • NIT Warangal', margin, doc.y + 4, { align: 'center', width: pageWidth });

    doc.end();
  });
}

exports.sendEmail = async (req, res) => {
  const cert = await Certificate.findByPk(req.params.id, {
    include: [
      { model: User, as: 'doctor', attributes: ['name'] },
      { model: User, as: 'student', attributes: ['name', 'email', 'rollNumber'] }
    ]
  });
  if (!cert) return res.status(404).json({ message: 'Certificate not found' });
  if (!cert.approved) return res.status(400).json({ message: 'Only approved certificates can be emailed' });
  const studentEmail = cert.student?.email;
  if (!studentEmail) return res.status(400).json({ message: 'Student email not found' });

  try {
    const pdfBuffer = await generateCertificatePDF(cert);
    await sendCertificateEmail(studentEmail, cert, pdfBuffer);
    res.json({ message: 'Certificate sent to student email' });
  } catch (err) {
    console.error('Send certificate email error:', err);
    res.status(500).json({ message: 'Failed to send email', error: err.message });
  }
};
