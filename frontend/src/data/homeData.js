export const HERO_SUGGESTIONS = [
  'Income Certificate',
  'Student Scholarship',
  'Birth Registration',
  'Senior Citizen Pension',
];

export const HERO_METRICS = [
  { value: '45+', label: 'Digital Services' },
  { value: '30+', label: 'Welfare Schemes' },
  { value: '24/7', label: 'AI Citizen Guide' },
  { value: '99.4%', label: 'Online Tracking SLA' },
];

export const FEATURED_SERVICES = [
  {
    id: 'income-certificate',
    title: 'Income Certificate',
    department: 'Revenue Department',
    sla: '5 Working Days',
    fee: '₹30 Fee',
    description:
      'Official annual family income verification required for scholarships, fee concessions, and welfare benefits.',
  },
  {
    id: 'birth-certificate',
    title: 'Birth Registration & Certificate',
    department: 'Municipal Administration',
    sla: '3 Working Days',
    fee: 'Free (within 21 days)',
    description:
      'Register newborn records digitally and download verified birth certificates with QR validation.',
  },
  {
    id: 'driving-licence-info',
    title: 'Driving Licence Renewal',
    department: 'Transport Department',
    sla: '7 Working Days',
    fee: '₹200 Fee',
    description:
      'Renew expired or expiring driving licenses online and schedule biometric verification slots.',
  },
  {
    id: 'residence-certificate',
    title: 'Residence / Domicile Certificate',
    department: 'Revenue Department',
    sla: '5 Working Days',
    fee: '₹30 Fee',
    description:
      'Verify state residency for educational admissions, public employment, and housing schemes.',
  },
  {
    id: 'vehicle-registration',
    title: 'Vehicle Registration (RC)',
    department: 'Transport Department',
    sla: '10 Working Days',
    fee: '₹600 + Tax',
    description:
      'Manage RC ownership transfer, hypothecation termination, and smart card renewal online.',
  },
  {
    id: 'pension-services',
    title: 'Citizen Pension Services',
    department: 'Social Welfare Dept',
    sla: '10 Working Days',
    fee: 'Free',
    description:
      'Apply for Old Age, Widow, or Disability social security pensions with transparent DBT tracking.',
  },
];

export const FEATURED_SCHEMES = [
  {
    id: 'nsp-post-matric',
    title: 'NSP — Post-Matric Scholarship',
    ministry: 'Ministry of Education',
    benefit: 'Tuition + Maintenance DBT',
    audience: 'College Students',
    summary:
      'Central & State scholarship gateway for meritorious and economically weaker students (OTR + Income Certificate).',
  },
  {
    id: 'pm-kisan',
    title: 'PM-KISAN Samman Nidhi',
    ministry: 'Ministry of Agriculture',
    benefit: 'Rs. 6,000 / year DBT',
    audience: 'Farmer Families',
    summary:
      'Direct income support of Rs. 6,000 annually in three equal Rs. 2,000 installments to landholding farmer accounts.',
  },
  {
    id: 'ayushman-bharat-pmjay',
    title: 'Ayushman Bharat — PM-JAY',
    ministry: 'Ministry of Health & Family Welfare',
    benefit: 'Rs. 5,00,000 / year Cover',
    audience: 'Eligible Families & Seniors 70+',
    summary:
      'Cashless secondary and tertiary hospitalization insurance cover across empanelled hospitals nationwide.',
  },
];

export const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Discover & Check Eligibility',
    description:
      'Use Smart Search or the AI Assistant to find the right service or welfare scheme and verify required documents.',
  },
  {
    step: '02',
    title: 'Apply & Upload Documents',
    description:
      'Complete a guided digital form pre-filled from your citizen profile and upload PDF/image proofs securely.',
  },
  {
    step: '03',
    title: 'Officer Verification',
    description:
      'Assigned department officers review documents, verify details, or request clarifications with clear remarks.',
  },
  {
    step: '04',
    title: 'Track & Download',
    description:
      'Follow real-time milestones, receive instant notifications, and download your approved certificate or pass.',
  },
];

export const ANNOUNCEMENTS = [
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

export const AI_SAMPLE_PROMPTS = [
  {
    id: 'scholarship',
    prompt: 'How can a college student apply for the NSP Post-Matric Scholarship?',
    answer:
      'Check the National Scholarship Portal (NSP) Post-Matric Scholarship. You need an Aadhaar One Time Registration (OTR) ID, valid Income Certificate (typically <= Rs. 2.5L), Institution Bonafide, and previous marksheet.',
    linkTo: '/schemes/nsp-post-matric',
    linkLabel: 'View NSP Scholarship Details',
  },
  {
    id: 'income-docs',
    prompt: 'What documents are needed for an Income Certificate?',
    answer:
      'To apply for an Income Certificate (Revenue Department, 5-day SLA, Rs. 30 fee), prepare: Applicant Identity Proof, Current Address / Ration Card Proof, and Salary Slip or Self-Employed Income Declaration.',
    linkTo: '/services/income-certificate',
    linkLabel: 'Open Income Certificate Service',
  },
  {
    id: 'track-app',
    prompt: 'What benefits does PM-KISAN provide to farmers?',
    answer:
      'PM-KISAN (Pradhan Mantri Kisan Samman Nidhi) provides Rs. 6,000 per year in three equal Rs. 2,000 installments via Direct Benefit Transfer to eligible landholding farmer families with Aadhaar eKYC.',
    linkTo: '/schemes/pm-kisan',
    linkLabel: 'View PM-KISAN Details',
  },
];
