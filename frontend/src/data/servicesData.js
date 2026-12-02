export const SERVICE_CATEGORIES = [
  'All',
  'Certificates',
  'Welfare & Pensions',
  'Education',
  'Municipal & Tax',
  'Transport',
];

export const SERVICES_DATA = [
  {
    id: 'birth-certificate',
    title: 'Birth Certificate',
    category: 'Certificates',
    department: 'Municipal Administration',
    sla: '3 Working Days',
    fee: 'Free (within 21 days)',
    shortDescription:
      'Register newborn birth details digitally and obtain a QR-verified official birth certificate.',
    eligibility: [
      'Birth must have occurred within the municipal or panchayat jurisdiction.',
      'Parents or authorized hospital representative may apply.',
      'Late registrations (> 21 days) require an affidavit and delayed fee.',
    ],
    requiredDocuments: [
      'Hospital Discharge / Birth Summary Slip',
      'Parents Identity Proof (Aadhaar / Passport)',
      'Address Proof of Parents',
    ],
    instructions: [
      'Verify child name, date of birth, and hospital registration details.',
      'Upload clear PDF or JPG scans of the hospital slip and parent IDs.',
      'Submit the application and note your unique SGV reference ID.',
      'Download the digitally signed certificate once marked Approved.',
    ],
    formFields: [
      { name: 'childName', label: 'Child Full Name', type: 'text', required: true, placeholder: 'e.g., Aarav Sharma' },
      { name: 'dob', label: 'Date of Birth', type: 'date', required: true },
      { name: 'hospitalName', label: 'Hospital / Birth Place', type: 'text', required: true, placeholder: 'City General Hospital' },
      { name: 'parentNames', label: 'Mother & Father Names', type: 'text', required: true, placeholder: 'Meera Sharma & Rohan Sharma' },
    ],
  },
  {
    id: 'death-certificate',
    title: 'Death Certificate',
    category: 'Certificates',
    department: 'Municipal Administration',
    sla: '3 Working Days',
    fee: 'Free (within 21 days)',
    shortDescription:
      'Official registration and issuance of death certificates for legal, insurance, and inheritance purposes.',
    eligibility: [
      'Immediate family member, legal heir, or hospital authority may submit.',
      'Death must be recorded at the local registrar office.',
    ],
    requiredDocuments: [
      'Medical Cause of Death Certificate (Form 4 / 4A)',
      'Deceased Identity Proof',
      'Applicant Identity Proof & Relationship Declaration',
    ],
    instructions: [
      'Enter accurate date, place, and cause of death details.',
      'Attach hospital medical certificate and applicant ID proof.',
      'Track verification status via your Citizen Dashboard.',
    ],
    formFields: [
      { name: 'deceasedName', label: 'Name of Deceased', type: 'text', required: true, placeholder: 'Full legal name' },
      { name: 'dateOfDeath', label: 'Date of Death', type: 'date', required: true },
      { name: 'placeOfDeath', label: 'Place / Hospital Name', type: 'text', required: true, placeholder: 'Hospital or residence address' },
      { name: 'applicantRelation', label: 'Applicant Relationship', type: 'text', required: true, placeholder: 'e.g., Son / Daughter / Spouse' },
    ],
  },
  {
    id: 'income-certificate',
    title: 'Income Certificate',
    category: 'Certificates',
    department: 'Revenue Department',
    sla: '5 Working Days',
    fee: '₹30',
    shortDescription:
      'Official annual family income verification required for scholarships, fee concessions, and welfare subsidies.',
    eligibility: [
      'Applicant must be a resident of the state/district.',
      'Annual household income from all sources must be declared accurately.',
    ],
    requiredDocuments: [
      'Applicant Identity Proof',
      'Current Address / Ration Card Proof',
      'Salary Slip or Self-Employed Income Declaration',
    ],
    instructions: [
      'Enter total annual household income across all earning members.',
      'Upload income proof and residence verification.',
      'Revenue Inspector verifies details before approval.',
    ],
    formFields: [
      { name: 'annualIncome', label: 'Total Annual Family Income (₹)', type: 'number', required: true, placeholder: 'e.g., 180000' },
      { name: 'earningMembers', label: 'Number of Earning Members', type: 'number', required: true, placeholder: 'e.g., 1' },
      { name: 'occupation', label: 'Primary Household Occupation', type: 'text', required: true, placeholder: 'e.g., Agriculture / Private Job' },
      { name: 'purpose', label: 'Purpose of Certificate', type: 'text', required: true, placeholder: 'e.g., College Scholarship' },
    ],
  },
  {
    id: 'community-certificate',
    title: 'Community Certificate',
    category: 'Certificates',
    department: 'Revenue Department',
    sla: '7 Working Days',
    fee: '₹30',
    shortDescription:
      'Official caste/community status verification for educational reservations and government benefits.',
    eligibility: [
      'Applicant must belong to a notified community category.',
      'Permanent residence proof in the applying taluk/district is required.',
    ],
    requiredDocuments: [
      'Parent Community Certificate (if available)',
      'School Transfer Certificate / Birth Certificate',
      'Residence Proof & Identity Card',
    ],
    instructions: [
      'Select the exact community category and sub-caste name.',
      'Upload parent proof or school records showing community.',
      'Complete field verification if requested by the Revenue Officer.',
    ],
    formFields: [
      { name: 'communityCategory', label: 'Category', type: 'select', required: true, options: ['OBC', 'SC', 'ST', 'EWS', 'General'] },
      { name: 'subCaste', label: 'Community / Sub-Caste Name', type: 'text', required: true, placeholder: 'Enter notified community name' },
      { name: 'fatherName', label: 'Father / Guardian Name', type: 'text', required: true, placeholder: 'Full name' },
    ],
  },
  {
    id: 'residence-certificate',
    title: 'Residence Certificate',
    category: 'Certificates',
    department: 'Revenue Department',
    sla: '5 Working Days',
    fee: '₹30',
    shortDescription:
      'Domicile and continuous residency verification for state admissions, jobs, and civic benefits.',
    eligibility: [
      'Applicant must have resided continuously at the stated address for the required duration (typically 3+ years).',
    ],
    requiredDocuments: [
      'Identity Proof',
      'Utility Bill / Rental Agreement / Property Tax Receipt',
      'Self-Declaration of Continuous Stay',
    ],
    instructions: [
      'Provide complete residential address and years of stay.',
      'Upload utility bill or registered rental proof.',
      'Track verification status online.',
    ],
    formFields: [
      { name: 'yearsOfStay', label: 'Years at Current Address', type: 'number', required: true, placeholder: 'e.g., 8' },
      { name: 'fullAddress', label: 'Complete Residential Address', type: 'text', required: true, placeholder: 'House No, Street, District, PIN' },
      { name: 'purpose', label: 'Purpose', type: 'text', required: true, placeholder: 'e.g., State Quota Admission' },
    ],
  },
  {
    id: 'marriage-certificate',
    title: 'Marriage Certificate',
    category: 'Certificates',
    department: 'Registration Department',
    sla: '7 Working Days',
    fee: '₹100',
    shortDescription:
      'Legal registration of marriage and issuance of an official marriage registration certificate.',
    eligibility: [
      'Both partners must meet minimum legal marriage age requirements.',
      'At least one spouse must reside in the registration jurisdiction.',
    ],
    requiredDocuments: [
      'Age & Identity Proofs of Both Spouses',
      'Wedding Invitation / Ceremony Photograph',
      'Joint Declaration & Witness ID Proofs',
    ],
    instructions: [
      'Fill spouse details, marriage date, and venue information.',
      'Upload identity proofs and ceremony evidence.',
      'Book a short registrar office appointment if witness sign-off is needed.',
    ],
    formFields: [
      { name: 'spouseOneName', label: 'Partner 1 Full Name', type: 'text', required: true, placeholder: 'Full legal name' },
      { name: 'spouseTwoName', label: 'Partner 2 Full Name', type: 'text', required: true, placeholder: 'Full legal name' },
      { name: 'marriageDate', label: 'Date of Marriage', type: 'date', required: true },
      { name: 'venue', label: 'Place / Venue of Marriage', type: 'text', required: true, placeholder: 'City & venue name' },
    ],
  },
  {
    id: 'pension-services',
    title: 'Pension Services',
    category: 'Welfare & Pensions',
    department: 'Social Welfare Department',
    sla: '10 Working Days',
    fee: 'Free',
    shortDescription:
      'Apply for Old Age, Widow, or Disability social security pension and submit annual life verification.',
    eligibility: [
      'Old Age Pension: Age 60+ with annual income below threshold.',
      'Widow / Disability Pension: Valid supporting medical or legal certificate.',
    ],
    requiredDocuments: [
      'Age Proof / Identity Card',
      'Bank Passbook Front Page (for DBT)',
      'Income Certificate / Disability Certificate (if applicable)',
    ],
    instructions: [
      'Select pension category and confirm bank account IFSC details.',
      'Upload age, bank, and eligibility proofs.',
      'Receive monthly DBT credit status updates in notifications.',
    ],
    formFields: [
      { name: 'pensionType', label: 'Pension Category', type: 'select', required: true, options: ['Old Age Pension', 'Widow Pension', 'Disability Pension'] },
      { name: 'bankAccount', label: 'Bank Account Number (Last 4 Digits)', type: 'text', required: true, placeholder: 'e.g., 4821' },
      { name: 'ifscCode', label: 'Bank IFSC Code', type: 'text', required: true, placeholder: 'e.g., SBIN0001234' },
    ],
  },
  {
    id: 'scholarship-services',
    title: 'Scholarship Services',
    category: 'Education',
    department: 'Higher Education Department',
    sla: '14 Working Days',
    fee: 'Free',
    shortDescription:
      'Unified application window for pre-matric, post-matric, and merit-cum-means student scholarships.',
    eligibility: [
      'Enrolled in a recognized school, college, or university.',
      'Meets academic attendance and family income criteria.',
    ],
    requiredDocuments: [
      'Institution Bonafide Certificate',
      'Previous Year Marksheet',
      'Valid Income Certificate & Bank Details',
    ],
    instructions: [
      'Select current academic course and institution code.',
      'Upload bonafide letter, marksheet, and income certificate.',
      'Institution & department officers verify eligibility sequentially.',
    ],
    formFields: [
      { name: 'institutionName', label: 'School / College Name', type: 'text', required: true, placeholder: 'ABC Institute of Technology' },
      { name: 'courseName', label: 'Course & Year', type: 'text', required: true, placeholder: 'B.E. Computer Science - Final Year' },
      { name: 'lastPercentage', label: 'Previous Academic Score (%)', type: 'number', required: true, placeholder: 'e.g., 84' },
    ],
  },
  {
    id: 'property-tax',
    title: 'Property Tax',
    category: 'Municipal & Tax',
    department: 'Municipal Administration',
    sla: 'Instant / 2 Days',
    fee: 'Based on Assessment',
    shortDescription:
      'Assess annual municipal property tax, update ownership mutations, and download tax receipts.',
    eligibility: [
      'Property owners or authorized tenants within municipal limits.',
    ],
    requiredDocuments: [
      'Property Assessment / PID Number',
      'Previous Tax Receipt or Sale Deed',
    ],
    instructions: [
      'Enter Property ID (PID) and built-up area details.',
      'Upload ownership/assessment document if updating records.',
      'Review calculated tax statement and receipt confirmation.',
    ],
    formFields: [
      { name: 'propertyId', label: 'Property Assessment ID (PID)', type: 'text', required: true, placeholder: 'e.g., MUN-PID-88412' },
      { name: 'wardNumber', label: 'Municipal Ward / Zone', type: 'text', required: true, placeholder: 'e.g., Ward 14' },
      { name: 'builtUpArea', label: 'Built-Up Area (sq. ft.)', type: 'number', required: true, placeholder: 'e.g., 1250' },
    ],
  },
  {
    id: 'water-services',
    title: 'Water Services',
    category: 'Municipal & Tax',
    department: 'Water Supply & Sewerage Board',
    sla: '7 Working Days',
    fee: '₹250 Connection Fee',
    shortDescription:
      'Apply for a new domestic water tap connection, meter inspection, or billing correction.',
    eligibility: [
      'Residential or commercial premises within municipal water distribution lines.',
    ],
    requiredDocuments: [
      'Property Ownership / Rental NOC',
      'Latest Property Tax Receipt',
      'Applicant Identity Proof',
    ],
    instructions: [
      'Select connection request type and property address.',
      'Attach ownership proof and tax receipt.',
      'Field engineer schedules site inspection before activation.',
    ],
    formFields: [
      { name: 'requestType', label: 'Service Type', type: 'select', required: true, options: ['New Domestic Connection', 'Meter Replacement', 'Billing Correction'] },
      { name: 'premisesAddress', label: 'Premises Address', type: 'text', required: true, placeholder: 'Door No, Street, Area' },
      { name: 'consumerNo', label: 'Existing Consumer No (if any)', type: 'text', required: false, placeholder: 'Optional for new connection' },
    ],
  },
  {
    id: 'driving-licence-info',
    title: 'Driving Licence Information',
    category: 'Transport',
    department: 'Transport Department (RTO)',
    sla: '7 Working Days',
    fee: '₹200',
    shortDescription:
      'Apply for learner licence slots, driving licence renewal, address updates, or duplicate DL issuance.',
    eligibility: [
      'Applicant must be 18+ years old (16+ for gearless < 50cc).',
      'Valid medical fitness form required for applicants aged 40+.',
    ],
    requiredDocuments: [
      'Age & Address Proof',
      'Existing Driving Licence (for renewal/duplicate)',
      'Form 1A Medical Certificate (if age >= 40)',
    ],
    instructions: [
      'Select licence service type and RTO zone.',
      'Upload identity/address proofs and existing DL scan.',
      'Book an RTO biometric/test appointment slot.',
    ],
    formFields: [
      { name: 'dlServiceType', label: 'Licence Service', type: 'select', required: true, options: ['New Learner Licence', 'DL Renewal', 'Address Change', 'Duplicate DL'] },
      { name: 'dlNumber', label: 'Existing DL Number (if applicable)', type: 'text', required: false, placeholder: 'e.g., TN01 20190012345' },
      { name: 'rtoCode', label: 'Preferred RTO Office', type: 'text', required: true, placeholder: 'e.g., Central RTO Zone-1' },
    ],
  },
  {
    id: 'vehicle-registration',
    title: 'Vehicle Registration',
    category: 'Transport',
    department: 'Transport Department (RTO)',
    sla: '10 Working Days',
    fee: '₹600 + Road Tax',
    shortDescription:
      'Manage RC ownership transfer, hypothecation termination, address update, and fitness renewal.',
    eligibility: [
      'Registered vehicle owner or transferee with valid insurance and PUC.',
    ],
    requiredDocuments: [
      'Registration Certificate (RC)',
      'Valid Motor Insurance & Pollution Under Control (PUC)',
      'Form 29/30 (for Ownership Transfer)',
    ],
    instructions: [
      'Enter Vehicle Registration Number and Chassis last 5 digits.',
      'Upload RC, insurance, and PUC certificates.',
      'Track RTO officer approval and smart card dispatch.',
    ],
    formFields: [
      { name: 'vehicleNumber', label: 'Vehicle Registration Number', type: 'text', required: true, placeholder: 'e.g., KA01AB1234' },
      { name: 'chassisLast5', label: 'Chassis Number (Last 5 Digits)', type: 'text', required: true, placeholder: 'e.g., 98421' },
      { name: 'rcServiceType', label: 'RC Request Type', type: 'select', required: true, options: ['Ownership Transfer', 'Hypothecation Termination', 'RC Renewal', 'Address Update'] },
    ],
  },
];
