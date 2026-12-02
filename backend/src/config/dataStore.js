import bcrypt from 'bcryptjs';
import { SCHEMES_CATALOG, SERVICES_CATALOG } from './catalogData.js';

const BCRYPT_ROUNDS = 10;

/**
 * In-memory data store seeded with bcrypt-hashed passwords (zero plain-text storage).
 * Designed as a clean repository boundary to swap for MySQL queries later.
 */
export const usersStore = [
  {
    id: 'CIT-1001',
    fullName: 'Ananya Krishnan',
    email: 'citizen@smartgov.demo',
    phone: '9876543210',
    passwordHash: bcrypt.hashSync('Citizen@123', BCRYPT_ROUNDS),
    role: 'citizen',
    department: null,
    isActive: true,
    profile: {
      dob: '2003-06-14',
      gender: 'Female',
      annualIncome: 180000,
      occupation: 'Student',
      education: 'B.E. Computer Science',
      category: 'OBC',
      state: 'Tamil Nadu',
      district: 'Chennai',
      address: '42 Lakeview Road, Adyar, Chennai - 600020',
    },
    createdAt: '2026-11-01T09:00:00.000Z',
  },
  {
    id: 'OFF-204',
    fullName: 'Rajesh Verma',
    email: 'officer@smartgov.demo',
    phone: '9811122334',
    passwordHash: bcrypt.hashSync('Officer@123', BCRYPT_ROUNDS),
    role: 'officer',
    department: 'Revenue Department',
    isActive: true,
    profile: {},
    createdAt: '2026-10-15T10:30:00.000Z',
  },
  {
    id: 'ADM-001',
    fullName: 'Dr. Kavita Nair',
    email: 'admin@smartgov.demo',
    phone: '9800011223',
    passwordHash: bcrypt.hashSync('Admin@123', BCRYPT_ROUNDS),
    role: 'admin',
    department: 'State E-Governance Mission',
    isActive: true,
    profile: {},
    createdAt: '2026-10-01T08:00:00.000Z',
  },
];

/**
 * Strips sensitive fields (passwordHash) before sending a user object in API responses.
 */
export function sanitizeUser(user) {
  if (!user) return null;
  const { passwordHash: _removed, ...safeUser } = user;
  return safeUser;
}

/**
 * In-memory notifications store aligned with the MySQL `notifications` table.
 */
export const notificationsStore = [
  {
    id: 'NOTIF-1',
    userId: 'CIT-1001',
    title: 'Additional Information Required — SGV-2026-0104',
    message:
      'Revenue Officer requested a clearer scan of your Income Declaration document.',
    type: 'Application',
    relatedRoute: '/citizen/applications/SGV-2026-0104',
    isRead: false,
    createdAt: '2026-12-01T10:00:00.000Z',
  },
  {
    id: 'NOTIF-2',
    userId: 'CIT-1001',
    title: 'Upcoming Office Appointment Reminder',
    message:
      'Your Revenue Department slot (APT-401) is scheduled for 08 Dec 2026 at 10:30 AM.',
    type: 'Appointment',
    relatedRoute: '/citizen/appointments',
    isRead: false,
    createdAt: '2026-11-30T15:00:00.000Z',
  },
  {
    id: 'NOTIF-3',
    userId: 'CIT-1001',
    title: 'Residence Certificate Approved',
    message:
      'Application SGV-2026-0071 has been approved. Digital certificate is available.',
    type: 'Application',
    relatedRoute: '/citizen/applications/SGV-2026-0071',
    isRead: true,
    createdAt: '2026-11-04T11:30:00.000Z',
  },
  {
    id: 'NOTIF-OFF-1',
    userId: 'OFF-204',
    title: 'New Application Assigned — SGV-2026-0112',
    message:
      'Community Certificate application from Vikram Deshmukh is awaiting verification.',
    type: 'Application',
    relatedRoute: '/officer/applications/SGV-2026-0112',
    isRead: false,
    createdAt: '2026-12-01T09:15:00.000Z',
  },
];

export function createNotificationRecord({
  userId,
  title,
  message,
  type = 'System',
  relatedRoute = '/',
}) {
  const record = {
    id: `NOTIF-${Date.now()}-${Math.floor(100 + Math.random() * 899)}`,
    userId,
    title,
    message,
    type,
    relatedRoute,
    isRead: false,
    createdAt: new Date().toISOString(),
  };
  notificationsStore.unshift(record);
  return record;
}

export const servicesStore = [...SERVICES_CATALOG];
export const schemesStore = [...SCHEMES_CATALOG];

export const announcementsStore = [
  {
    id: 'ann-1',
    category: 'Deadlines',
    badge: 'Deadline',
    tone: 'warning',
    date: '15 Dec 2026',
    title: 'NSP Post-Matric Scholarship OTR & Renewal Window Open',
    summary:
      'Students applying on National Scholarship Portal (scholarships.gov.in) should complete Aadhaar OTR eKYC and upload updated Income Certificates.',
  },
  {
    id: 'ann-2',
    category: 'New Schemes',
    badge: 'New',
    tone: 'success',
    date: '01 Dec 2026',
    title: 'Ayushman Bharat PM-JAY Coverage for Senior Citizens Aged 70+',
    summary:
      'All citizens aged 70+ can now apply for Rs. 5 Lakh annual cashless health cover irrespective of family income.',
  },
  {
    id: 'ann-3',
    category: 'Updates',
    badge: 'Update',
    tone: 'info',
    date: '28 Nov 2026',
    title: 'Extended Counter Hours for Driving Licence & RC Biometrics',
    summary:
      'Regional Transport Offices now support Saturday morning appointment bookings from 9:00 AM to 1:00 PM.',
  },
];

export const applicationsStore = [
  {
    id: 'SGV-2026-0104',
    citizenId: 'CIT-1001',
    citizenName: 'Ananya Krishnan',
    serviceId: 'income-certificate',
    serviceTitle: 'Income Certificate',
    department: 'Revenue Department',
    submittedDate: '2026-11-24',
    updatedDate: '2026-11-29',
    status: 'Additional Information Required',
    officerRemarks:
      'Please upload a clearer scan of your latest salary slip or self-employed income declaration for NSP scholarship verification.',
    formData: {
      annualIncome: '180000',
      earningMembers: '1',
      occupation: 'Self-Employed Tailoring',
      purpose: 'NSP Post-Matric Scholarship (scholarships.gov.in)',
    },
    documents: [
      {
        id: 'DOC-901',
        type: 'Applicant Identity Proof',
        fileName: 'sample_aadhaar_masked.pdf',
        size: '420 KB',
        status: 'Verified',
        note: 'Identity details match citizen profile.',
        uploadedAt: '2026-11-24',
      },
      {
        id: 'DOC-902',
        type: 'Salary Slip or Self-Employed Income Declaration',
        fileName: 'sample_income_declaration.jpg',
        size: '310 KB',
        status: 'Rejected',
        note: 'Scan is blurry; please re-upload clear PDF/JPG.',
        uploadedAt: '2026-11-24',
      },
    ],
    timeline: [
      {
        status: 'Submitted',
        date: '2026-11-24 10:15 AM',
        actor: 'Citizen Portal',
        note: 'Application SGV-2026-0104 submitted with 2 supporting documents.',
      },
      {
        status: 'Under Verification',
        date: '2026-11-26 02:30 PM',
        actor: 'Revenue Verification Desk',
        note: 'Identity proof verified against citizen profile.',
      },
      {
        status: 'Under Review',
        date: '2026-11-28 11:05 AM',
        actor: 'Officer Rajesh Verma',
        note: 'Assigned to Revenue Inspector for income assessment.',
      },
      {
        status: 'Additional Information Required',
        date: '2026-11-29 04:10 PM',
        actor: 'Officer Rajesh Verma',
        note: 'Income declaration scan is unreadable; please re-upload clear PDF/JPG.',
      },
    ],
  },
  {
    id: 'SGV-2026-0115',
    citizenId: 'CIT-1001',
    citizenName: 'Ananya Krishnan',
    serviceId: 'driving-licence-info',
    serviceTitle: 'Driving Licence Renewal (RTO)',
    department: 'Transport Department (RTO)',
    submittedDate: '2026-11-29',
    updatedDate: '2026-12-01',
    status: 'Under Verification',
    officerRemarks: 'Address proof received; biometric slot scheduled for 12 Dec 2026.',
    formData: {
      dlServiceType: 'DL Renewal',
      dlNumber: 'TN01 20180044129',
      rtoCode: 'Central RTO Zone-1',
    },
    documents: [
      {
        id: 'DOC-971',
        type: 'Existing Driving Licence',
        fileName: 'sample_driving_licence.pdf',
        size: '340 KB',
        status: 'Verified',
        note: 'Valid prior licence record confirmed.',
        uploadedAt: '2026-11-29',
      },
    ],
    timeline: [
      {
        status: 'Submitted',
        date: '2026-11-29 11:10 AM',
        actor: 'Citizen Portal',
        note: 'Driving Licence renewal application submitted.',
      },
      {
        status: 'Under Verification',
        date: '2026-12-01 09:45 AM',
        actor: 'Central RTO Desk',
        note: 'Existing licence verified; awaiting biometric slot check-in.',
      },
    ],
  },
  {
    id: 'SGV-2026-0112',
    citizenId: 'CIT-1022',
    citizenName: 'Vikram Deshmukh',
    serviceId: 'community-certificate',
    serviceTitle: 'Community Certificate',
    department: 'Revenue Department',
    submittedDate: '2026-11-30',
    updatedDate: '2026-11-30',
    status: 'Submitted',
    officerRemarks: 'Queued at Revenue Verification Desk.',
    formData: {
      communityCategory: 'OBC',
      subCaste: 'Notified Category B',
      fatherName: 'Suresh Deshmukh',
    },
    documents: [
      {
        id: 'DOC-951',
        type: 'Parent Community Certificate (if available)',
        fileName: 'sample_parent_cert.pdf',
        size: '380 KB',
        status: 'Pending',
        note: '',
        uploadedAt: '2026-11-30',
      },
    ],
    timeline: [
      {
        status: 'Submitted',
        date: '2026-11-30 03:20 PM',
        actor: 'Citizen Portal',
        note: 'Application SGV-2026-0112 submitted.',
      },
    ],
  },
  {
    id: 'SGV-2026-0098',
    citizenId: 'CIT-1001',
    citizenName: 'Ananya Krishnan',
    serviceId: 'scholarship-services',
    serviceTitle: 'NSP Scholarship Renewal',
    department: 'Higher Education Department',
    submittedDate: '2026-11-18',
    updatedDate: '2026-11-27',
    status: 'Under Review',
    officerRemarks: 'Institution bonafide and OTR verification completed; awaiting final sanction.',
    formData: {
      institutionName: 'State Engineering College',
      courseName: 'B.E. Computer Science - Final Year (OTR: 20260048192)',
      lastPercentage: '86',
    },
    documents: [
      {
        id: 'DOC-881',
        type: 'Institution Bonafide Certificate',
        fileName: 'sample_bonafide_2026.pdf',
        size: '510 KB',
        status: 'Verified',
        note: 'Verified with institution code.',
        uploadedAt: '2026-11-18',
      },
    ],
    timeline: [
      {
        status: 'Submitted',
        date: '2026-11-18 09:40 AM',
        actor: 'Citizen Portal',
        note: 'Scholarship renewal application submitted.',
      },
      {
        status: 'Under Review',
        date: '2026-11-27 12:00 PM',
        actor: 'Scholarship Sanction Cell',
        note: 'Final merit list and DBT validation in progress.',
      },
    ],
  },
  {
    id: 'SGV-2026-0071',
    citizenId: 'CIT-1001',
    citizenName: 'Ananya Krishnan',
    serviceId: 'residence-certificate',
    serviceTitle: 'Residence Certificate',
    department: 'Revenue Department',
    submittedDate: '2026-10-30',
    updatedDate: '2026-11-04',
    status: 'Approved',
    officerRemarks: 'Digitally signed Residence Certificate issued.',
    formData: {
      yearsOfStay: '9',
      fullAddress: '42 Lakeview Road, Adyar, Chennai - 600020',
      purpose: 'College Hostel Verification',
    },
    documents: [
      {
        id: 'DOC-741',
        type: 'Utility Bill / Rental Agreement',
        fileName: 'sample_eb_bill_oct2026.pdf',
        size: '295 KB',
        status: 'Verified',
        note: 'Utility bill verified.',
        uploadedAt: '2026-10-30',
      },
    ],
    timeline: [
      {
        status: 'Submitted',
        date: '2026-10-30 01:12 PM',
        actor: 'Citizen Portal',
        note: 'Application received.',
      },
      {
        status: 'Approved',
        date: '2026-11-04 11:30 AM',
        actor: 'Officer Rajesh Verma',
        note: 'Certificate approved and ready for download.',
      },
    ],
  },
];

export const appointmentsStore = [
  {
    id: 'APT-401',
    citizenId: 'CIT-1001',
    citizenName: 'Ananya Krishnan',
    officeId: 'OFF-REV-1',
    officeName: 'Taluk Citizen Facilitation Center — Adyar',
    department: 'Revenue Department',
    applicationId: 'SGV-2026-0104',
    date: '2026-12-08',
    timeSlot: '10:30 AM - 11:00 AM',
    purpose: 'Original income document verification',
    status: 'Booked',
  },
  {
    id: 'APT-389',
    citizenId: 'CIT-1001',
    citizenName: 'Ananya Krishnan',
    officeId: 'OFF-RTO-1',
    officeName: 'Regional Transport Office (RTO Zone-1)',
    department: 'Transport Department (RTO)',
    applicationId: 'SGV-2026-0115',
    date: '2026-12-12',
    timeSlot: '02:00 PM - 02:30 PM',
    purpose: 'Driving Licence biometric renewal',
    status: 'Booked',
  },
  {
    id: 'APT-315',
    citizenId: 'CIT-1001',
    citizenName: 'Ananya Krishnan',
    officeId: 'OFF-REV-1',
    officeName: 'Taluk Citizen Facilitation Center — Adyar',
    department: 'Revenue Department',
    applicationId: 'SGV-2026-0071',
    date: '2026-11-02',
    timeSlot: '11:30 AM - 12:00 PM',
    purpose: 'Residence verification counter check',
    status: 'Completed',
  },
];
