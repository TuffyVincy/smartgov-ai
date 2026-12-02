import { createContext, useContext } from 'react';
import { SERVICES_DATA } from '../data/servicesData';
import { SCHEMES_DATA } from '../data/schemesData';
import { ANNOUNCEMENTS } from '../data/homeData';

export const PortalContext = createContext(null);

export const PORTAL_STORAGE_KEY = 'smartgov_portal_data_v3';

export const APPLICATION_STATUSES = [
  'Submitted',
  'Under Verification',
  'Under Review',
  'Additional Information Required',
  'Approved',
  'Rejected',
];

export const DOCUMENT_CATEGORIES = [
  'Identity Proof',
  'Address Proof',
  'Income Proof',
  'Education',
  'Vehicle / Property',
  'Other',
];

export const OFFICES_DATA = [
  {
    id: 'OFF-REV-1',
    name: 'Taluk Citizen Facilitation Center — Adyar',
    department: 'Revenue Department',
    address: '14 Sardar Patel Road, Adyar, Chennai',
  },
  {
    id: 'OFF-MUN-1',
    name: 'Municipal Zonal Office — Central Ward',
    department: 'Municipal Administration',
    address: '88 Civic Square, Zone 5',
  },
  {
    id: 'OFF-RTO-1',
    name: 'Regional Transport Office (RTO Zone-1)',
    department: 'Transport Department (RTO)',
    address: '210 Highway Service Road, North Block',
  },
  {
    id: 'OFF-EDU-1',
    name: 'Higher Education Scholarship Desk',
    department: 'Higher Education Department',
    address: '3rd Floor, Directorate of Collegiate Education',
  },
  {
    id: 'OFF-SOC-1',
    name: 'District Social Welfare Office',
    department: 'Social Welfare Department',
    address: 'Collectorate Annex, Block B',
  },
];

export const TIME_SLOTS = [
  '09:30 AM - 10:00 AM',
  '10:30 AM - 11:00 AM',
  '11:30 AM - 12:00 PM',
  '02:00 PM - 02:30 PM',
  '03:30 PM - 04:00 PM',
];

export const INITIAL_VAULT_DOCUMENTS = [
  {
    id: 'VAULT-101',
    title: 'Masked Aadhaar Card (Sample)',
    category: 'Identity Proof',
    fileName: 'sample_aadhaar_masked.pdf',
    size: '420 KB',
    status: 'Verified',
    uploadedAt: '2026-11-20',
  },
  {
    id: 'VAULT-102',
    title: 'Electricity Utility Bill (Sample)',
    category: 'Address Proof',
    fileName: 'sample_eb_bill_oct2026.pdf',
    size: '295 KB',
    status: 'Verified',
    uploadedAt: '2026-10-30',
  },
  {
    id: 'VAULT-103',
    title: 'College Bonafide Letter (Sample)',
    category: 'Education',
    fileName: 'sample_bonafide_2026.pdf',
    size: '510 KB',
    status: 'Verified',
    uploadedAt: '2026-11-18',
  },
  {
    id: 'VAULT-104',
    title: 'Self-Employed Income Declaration (Sample)',
    category: 'Income Proof',
    fileName: 'sample_income_declaration.jpg',
    size: '310 KB',
    status: 'Rejected',
    uploadedAt: '2026-11-24',
  },
];

export const INITIAL_APPLICATIONS = [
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
      {
        id: 'DOC-952',
        type: 'Residence Proof & Identity Card',
        fileName: 'sample_residence_id.pdf',
        size: '410 KB',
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
      {
        id: 'DOC-882',
        type: 'Previous Year Marksheet',
        fileName: 'sample_sem6_marksheet.pdf',
        size: '640 KB',
        status: 'Verified',
        note: 'Marks match eligibility threshold.',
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
        status: 'Under Verification',
        date: '2026-11-21 03:20 PM',
        actor: 'College Nodal Officer',
        note: 'Bonafide and semester marks confirmed.',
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
        status: 'Under Verification',
        date: '2026-11-01 10:00 AM',
        actor: 'Revenue Desk',
        note: 'Address utility bill verified.',
      },
      {
        status: 'Under Review',
        date: '2026-11-02 04:45 PM',
        actor: 'Tahsildar Office',
        note: 'Recommended for approval.',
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

export const INITIAL_APPOINTMENTS = [
  {
    id: 'APT-401',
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
    citizenName: 'Ananya Krishnan',
    officeId: 'OFF-RTO-1',
    officeName: 'Regional Transport Office (RTO Zone-1)',
    department: 'Transport Department (RTO)',
    applicationId: null,
    date: '2026-12-12',
    timeSlot: '02:00 PM - 02:30 PM',
    purpose: 'Driving Licence biometric renewal',
    status: 'Booked',
  },
  {
    id: 'APT-315',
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

export const INITIAL_NOTIFICATIONS = [
  {
    id: 'NOTIF-1',
    audience: 'citizen',
    title: 'Additional Information Required — SGV-2026-0104',
    message:
      'Revenue Officer requested a clearer scan of your Income Declaration document.',
    type: 'Application',
    relatedTo: '/citizen/applications/SGV-2026-0104',
    createdAt: '2 hours ago',
    isRead: false,
  },
  {
    id: 'NOTIF-2',
    audience: 'citizen',
    title: 'Upcoming Office Appointment Reminder',
    message:
      'Your Revenue Department slot (APT-401) is scheduled for 08 Dec 2026 at 10:30 AM.',
    type: 'Appointment',
    relatedTo: '/citizen/appointments',
    createdAt: '1 day ago',
    isRead: false,
  },
  {
    id: 'NOTIF-3',
    audience: 'citizen',
    title: 'Residence Certificate Approved',
    message:
      'Application SGV-2026-0071 has been approved. Digital certificate is available.',
    type: 'Application',
    relatedTo: '/citizen/applications/SGV-2026-0071',
    createdAt: 'Nov 04, 2026',
    isRead: true,
  },
  {
    id: 'NOTIF-OFF-1',
    audience: 'officer',
    department: 'Revenue Department',
    title: 'New Application Assigned — SGV-2026-0112',
    message:
      'Community Certificate application from Vikram Deshmukh is awaiting initial verification.',
    type: 'Application',
    relatedTo: '/officer/applications/SGV-2026-0112',
    createdAt: '3 hours ago',
    isRead: false,
  },
];

export const INITIAL_ACTIVITY = [
  {
    id: 'ACT-1',
    title: 'Officer requested clarification on SGV-2026-0104',
    timestamp: '2026-11-29 04:10 PM',
  },
  {
    id: 'ACT-2',
    title: 'Scholarship application SGV-2026-0098 moved to Under Review',
    timestamp: '2026-11-27 12:00 PM',
  },
  {
    id: 'ACT-3',
    title: 'Booked Revenue counter appointment APT-401',
    timestamp: '2026-11-25 09:20 AM',
  },
];

export const INITIAL_USERS = [
  {
    id: 'CIT-1001',
    fullName: 'Ananya Krishnan',
    email: 'citizen@smartgov.demo',
    phone: '9876543210',
    role: 'citizen',
    department: '—',
    isActive: true,
  },
  {
    id: 'CIT-1022',
    fullName: 'Vikram Deshmukh',
    email: 'vikram.d@example.com',
    phone: '9822334455',
    role: 'citizen',
    department: '—',
    isActive: true,
  },
  {
    id: 'OFF-204',
    fullName: 'Rajesh Verma',
    email: 'officer@smartgov.demo',
    phone: '9811122334',
    role: 'officer',
    department: 'Revenue Department',
    isActive: true,
  },
  {
    id: 'OFF-310',
    fullName: 'Meenakshi Sundaram',
    email: 'meenakshi.rto@smartgov.demo',
    phone: '9844556677',
    role: 'officer',
    department: 'Transport Department (RTO)',
    isActive: true,
  },
  {
    id: 'ADM-001',
    fullName: 'Dr. Kavita Nair',
    email: 'admin@smartgov.demo',
    phone: '9800011223',
    role: 'admin',
    department: 'State E-Governance Mission',
    isActive: true,
  },
];

export const INITIAL_SETTINGS = {
  portalName: 'SmartGov AI — Unified Citizen Services Portal',
  maxUploadMb: 5,
  slotCapacity: 3,
  maintenanceMode: false,
  emailNotifications: true,
};

export const INITIAL_SERVICES = SERVICES_DATA.map((s) => ({
  ...s,
  isActive: true,
}));

export const INITIAL_SCHEMES = SCHEMES_DATA.map((s) => ({
  ...s,
  isActive: true,
}));

export const INITIAL_ANNOUNCEMENTS = ANNOUNCEMENTS;

export function usePortal() {
  const ctx = useContext(PortalContext);
  if (!ctx) {
    throw new Error('usePortal must be used inside PortalProvider');
  }
  return ctx;
}
