export const SCHEME_CATEGORIES = [
  'All',
  'Education',
  'Agriculture',
  'Housing',
  'Healthcare',
  'Skill & Business',
  'Social Welfare',
];

export const SCHEMES_DATA = [
  {
    id: 'nsp-post-matric',
    title: 'National Scholarship Portal (NSP) — Post-Matric Scholarship',
    category: 'Education',
    ministry: 'Ministry of Education / Social Justice',
    benefit: 'Tuition Waiver + Maintenance Allowance',
    audience: 'College & Diploma Students',
    officialUrl: 'https://scholarships.gov.in',
    summary:
      'Single-window Central & State scholarship portal providing tuition reimbursement and maintenance allowance to meritorious and economically weaker students.',
    eligibilityCriteria: [
      'Must be enrolled full-time in a recognized post-matric school, college, or university.',
      'Annual household income generally within Rs. 2,50,000 (varies by Central/State scheme).',
      'Mandatory One Time Registration (OTR) number using Aadhaar/APAAR ID and eKYC.',
    ],
    benefitsList: [
      'Direct Benefit Transfer (DBT) of tuition fee waiver and monthly maintenance allowance.',
      'Unified tracking across Central, State, and UGC scholarship schemes.',
    ],
    requiredDocuments: [
      'One Time Registration (OTR) ID & Aadhaar eKYC',
      'Valid Income Certificate (Revenue Department)',
      'Institution Bonafide Certificate & Previous Marksheet',
      'Aadhaar-seeded Bank Account Passbook',
    ],
    applicationInstructions: [
      'Obtain an Income Certificate and Residence Certificate from the SmartGov Services portal.',
      'Generate your OTR number on scholarships.gov.in using Aadhaar/APAAR.',
      'Apply via Scholarship Services and upload bonafide and income documents.',
    ],
    relatedIds: ['pmkvy-skill-india', 'pm-mudra-yojana'],
  },
  {
    id: 'pm-kisan',
    title: 'PM-KISAN (Pradhan Mantri Kisan Samman Nidhi)',
    category: 'Agriculture',
    ministry: 'Ministry of Agriculture & Farmers Welfare',
    benefit: 'Rs. 6,000 / year DBT',
    audience: 'Landholding Farmer Families',
    officialUrl: 'https://pmkisan.gov.in',
    summary:
      'Central income support scheme providing Rs. 6,000 annually in three equal Rs. 2,000 installments directly to eligible landholding farmer bank accounts.',
    eligibilityCriteria: [
      'Indian citizen belonging to a landholding farmer family with cultivable land registered in their name.',
      'Mandatory Aadhaar seeding with bank account and completed eKYC.',
      'Excludes institutional landholders, income tax payers, and constitutional/government officers.',
    ],
    benefitsList: [
      'Rs. 6,000 per year paid in three equal installments of Rs. 2,000 via Direct Benefit Transfer.',
      'Supports agricultural input procurement and domestic farm needs.',
    ],
    requiredDocuments: [
      'Aadhaar Card (with eKYC completed)',
      'Cultivable Land Ownership Record (Patta / Khata / 7-12 Extract)',
      'Aadhaar-linked Bank Account Details',
    ],
    applicationInstructions: [
      'Verify land ownership records and ensure bank account is Aadhaar-seeded.',
      'Complete eKYC through pmkisan.gov.in or your local Common Service / Revenue facilitation counter.',
    ],
    relatedIds: ['pm-mudra-yojana', 'ayushman-bharat-pmjay'],
  },
  {
    id: 'ayushman-bharat-pmjay',
    title: 'Ayushman Bharat — PM-JAY (Jan Arogya Yojana)',
    category: 'Healthcare',
    ministry: 'Ministry of Health & Family Welfare',
    benefit: 'Rs. 5,00,000 / family / year',
    audience: 'Eligible Households & Seniors 70+',
    officialUrl: 'https://pmjay.gov.in',
    summary:
      'National cashless health assurance scheme providing up to Rs. 5 lakh per family per year for secondary and tertiary hospitalization across empanelled hospitals.',
    eligibilityCriteria: [
      'Families identified under SECC 2011 rural/urban deprivation & occupational criteria.',
      'All senior citizens aged 70 years and above are eligible irrespective of socio-economic status or income.',
    ],
    benefitsList: [
      'Cashless hospitalization cover up to Rs. 5,00,000 per family per year.',
      'Covers diagnostics, medicines, pre-hospitalization (3 days), and post-hospitalization (15 days).',
    ],
    requiredDocuments: [
      'Aadhaar Card / Identity Proof',
      'Ration Card or Family ID (for family linkage)',
      'Age Proof (mandatory for Senior Citizen 70+ Vaya Vandana Card)',
    ],
    applicationInstructions: [
      'Check family or 70+ senior eligibility on beneficiary.nha.gov.in.',
      'Complete Aadhaar eKYC to download your Ayushman Card for cashless hospital admission.',
    ],
    relatedIds: ['ignoaps-nsap', 'pmay-urban'],
  },
  {
    id: 'pmay-urban',
    title: 'Pradhan Mantri Awas Yojana (PMAY-U / PMAY-G)',
    category: 'Housing',
    ministry: 'Ministry of Housing & Urban Affairs',
    benefit: 'EWS/LIG/MIG Housing Support',
    audience: 'First-Time Homebuyers (No Pucca House)',
    officialUrl: 'https://pmaymis.gov.in',
    summary:
      'Flagship "Housing for All" mission supporting Economically Weaker Section (EWS), LIG, and MIG families to construct or acquire their first pucca home.',
    eligibilityCriteria: [
      'Beneficiary family must not own a pucca house anywhere in India.',
      'EWS: Annual household income up to Rs. 3,00,000; LIG: Rs. 3,00,001 to Rs. 6,00,000.',
      'Family must not have availed central housing assistance previously.',
    ],
    benefitsList: [
      'Financial & interest subsidy assistance for constructing, purchasing, or enhancing a first pucca home.',
      'Priority civic utility & municipal plan integration.',
    ],
    requiredDocuments: [
      'Valid Income Certificate (Revenue Department)',
      'Residence / Domicile Certificate & Aadhaar',
      'Affidavit of not owning a pucca house & Property/Plot Record',
    ],
    applicationInstructions: [
      'Obtain an Income Certificate and Residence Certificate via SmartGov Services.',
      'Submit housing application at pmaymis.gov.in or your Municipal Administration desk.',
    ],
    relatedIds: ['ayushman-bharat-pmjay', 'ignoaps-nsap'],
  },
  {
    id: 'pm-mudra-yojana',
    title: 'Pradhan Mantri Mudra Yojana (PMMY)',
    category: 'Skill & Business',
    ministry: 'Ministry of Finance',
    benefit: 'Collateral-Free Loans up to Rs. 20L',
    audience: 'Micro & Small Entrepreneurs',
    officialUrl: 'https://www.jansamarth.in',
    summary:
      'Institutional collateral-free business credit across Shishu (up to Rs. 50,000), Kishore (up to Rs. 5L), Tarun (up to Rs. 10L), and Tarun Plus (up to Rs. 20L).',
    eligibilityCriteria: [
      'Indian citizen with a viable non-farm income-generating business plan (trading, manufacturing, services, or allied agriculture).',
      'Applicant must have no existing bank/financial loan default history.',
    ],
    benefitsList: [
      'Zero collateral required — backed by national credit guarantee funds.',
      'Four structured growth tiers: Shishu, Kishore, Tarun, and Tarun Plus (up to Rs. 20 Lakh).',
    ],
    requiredDocuments: [
      'Identity & Residence Proof (Aadhaar / PAN / Voter ID)',
      'Business Plan / Quotation & Udyam Registration (if existing)',
      'Bank Statement (last 6 months)',
    ],
    applicationInstructions: [
      'Prepare a simple project cost estimate and business registration details.',
      'Apply online via JanSamarth (jansamarth.in) or partner bank branch.',
    ],
    relatedIds: ['pmkvy-skill-india', 'pm-kisan'],
  },
  {
    id: 'pmkvy-skill-india',
    title: 'Pradhan Mantri Kaushal Vikas Yojana (PMKVY)',
    category: 'Skill & Business',
    ministry: 'Ministry of Skill Development & Entrepreneurship',
    benefit: 'Free Certified Training + Placement Aid',
    audience: 'Youth & Jobseekers (Age 15–45)',
    officialUrl: 'https://www.skillindiadigital.gov.in',
    summary:
      'Flagship skill-certification initiative offering free short-term industry training, NSDC certification via DigiLocker, and placement guidance.',
    eligibilityCriteria: [
      'Indian national aged between 15 and 45 years.',
      'Open to school/college students, dropouts, and unemployed youth seeking vocational skills.',
    ],
    benefitsList: [
      '100% free industry-aligned training across IT, Healthcare, Electronics, and Retail.',
      'Nationally recognized NSDC certificate stored in DigiLocker + placement support.',
    ],
    requiredDocuments: [
      'Aadhaar Card / Identity Proof',
      'Latest Education Certificate (if applicable)',
      'Bank Account Details (for applicable training/assessment benefits)',
    ],
    applicationInstructions: [
      'Register on Skill India Digital Hub (skillindiadigital.gov.in).',
      'Select an accredited nearby training center and enroll in an open batch.',
    ],
    relatedIds: ['nsp-post-matric', 'pm-mudra-yojana'],
  },
  {
    id: 'ignoaps-nsap',
    title: 'Indira Gandhi National Old Age Pension (IGNOAPS — NSAP)',
    category: 'Social Welfare',
    ministry: 'Ministry of Rural Development / Social Welfare',
    benefit: 'Monthly DBT Pension + State Top-Up',
    audience: 'BPL Senior Citizens (Age 60+)',
    officialUrl: 'https://www.nsap.nic.in',
    summary:
      'Centrally sponsored social security pension under NSAP providing direct monthly financial support to elderly citizens aged 60+ belonging to BPL households.',
    eligibilityCriteria: [
      'Applicant must be 60 years of age or older.',
      'Must belong to a Below Poverty Line (BPL) household per State/Central criteria.',
    ],
    benefitsList: [
      'Central pension of Rs. 200/month (ages 60–79) and Rs. 500/month (age 80+), typically enhanced with State Government top-up.',
      'Direct monthly credit to Aadhaar-seeded bank account.',
    ],
    requiredDocuments: [
      'Age Proof (Birth Certificate / Passport / Voter ID)',
      'BPL Ration Card / Income Certificate',
      'Aadhaar-linked Bank Passbook',
    ],
    applicationInstructions: [
      'Apply directly under Pension Services in SmartGov AI (Social Welfare Department).',
      'Upload age, BPL/income proof, and bank passbook for verification.',
    ],
    relatedIds: ['ayushman-bharat-pmjay', 'pmay-urban'],
  },
];
