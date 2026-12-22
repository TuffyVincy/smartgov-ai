-- ============================================================================
-- SmartGov AI — Sample Seed Data (Safe Demo Records)
-- Note: Passwords below use bcrypt hashes (demo password: "Password@123")
-- ============================================================================

USE smartgov_ai;

INSERT INTO departments (code, name, description) VALUES
  ('REV', 'Revenue Department', 'Income, residence, and community certificates'),
  ('MUN', 'Municipal Administration', 'Birth, death, property tax, and local civic services'),
  ('RTO', 'Transport Department (RTO)', 'Driving licences and vehicle registration'),
  ('EDU', 'Higher Education Department', 'Student scholarships and educational grants'),
  ('SOC', 'Social Welfare Department', 'Old age, widow, and disability pensions')
ON DUPLICATE KEY UPDATE name = VALUES(name);

INSERT INTO users (user_code, full_name, email, phone, password_hash, role, department_id)
VALUES
  ('CIT-1001', 'Ananya Krishnan', 'citizen@smartgov.demo', '9876543210', '$2b$10$examplehashplaceholderforseedingonly000000000000000000', 'citizen', NULL),
  ('OFF-204', 'Rajesh Verma', 'officer@smartgov.demo', '9811122334', '$2b$10$examplehashplaceholderforseedingonly000000000000000000', 'officer', (SELECT id FROM departments WHERE code = 'REV')),
  ('ADM-001', 'Dr. Kavita Nair', 'admin@smartgov.demo', '9800011223', '$2b$10$examplehashplaceholderforseedingonly000000000000000000', 'admin', NULL)
ON DUPLICATE KEY UPDATE email = VALUES(email);

INSERT INTO citizen_profiles (user_id, date_of_birth, gender, annual_income, occupation, education_level, social_category, state_name, district_name, residential_address)
VALUES
  ((SELECT id FROM users WHERE user_code = 'CIT-1001'), '2003-06-14', 'Female', 180000.00, 'Student', 'B.E. Computer Science', 'OBC', 'Tamil Nadu', 'Chennai', '42 Lakeview Road, Adyar, Chennai')
ON DUPLICATE KEY UPDATE district_name = VALUES(district_name);

INSERT INTO offices (office_code, department_id, name, address, slot_capacity)
VALUES
  ('OFF-REV-1', (SELECT id FROM departments WHERE code = 'REV'), 'Taluk Citizen Facilitation Center — Adyar', '14 Sardar Patel Road, Adyar, Chennai', 3),
  ('OFF-RTO-1', (SELECT id FROM departments WHERE code = 'RTO'), 'Regional Transport Office (RTO Zone-1)', '210 Highway Service Road, North Block', 3)
ON DUPLICATE KEY UPDATE name = VALUES(name);

INSERT INTO services (department_id, slug, title, category, short_description, eligibility_info, required_documents, application_instructions, form_schema, sla_days, fee_amount, fee_label)
VALUES
  (
    (SELECT id FROM departments WHERE code = 'REV'),
    'income-certificate',
    'Income Certificate',
    'Certificates',
    'Official annual family income verification for scholarships and subsidies.',
    JSON_ARRAY('Applicant must reside in the district.', 'Declare total household income.'),
    JSON_ARRAY('Applicant Identity Proof', 'Address Proof', 'Income Declaration'),
    JSON_ARRAY('Enter annual income.', 'Upload supporting proofs.', 'Track review status.'),
    JSON_ARRAY(JSON_OBJECT('name', 'annualIncome', 'label', 'Annual Income', 'type', 'number', 'required', true)),
    5,
    30.00,
    'Rs. 30'
  ),
  (
    (SELECT id FROM departments WHERE code = 'MUN'),
    'birth-certificate',
    'Birth Certificate',
    'Certificates',
    'Digital registration and QR-verified birth certificate issuance.',
    JSON_ARRAY('Birth occurred within municipal limits.'),
    JSON_ARRAY('Hospital Birth Summary', 'Parents Identity Proof'),
    JSON_ARRAY('Verify child birth date and hospital details.', 'Upload hospital slip.'),
    JSON_ARRAY(JSON_OBJECT('name', 'childName', 'label', 'Child Full Name', 'type', 'text', 'required', true)),
    3,
    0.00,
    'Free (within 21 days)'
  )
ON DUPLICATE KEY UPDATE title = VALUES(title);

INSERT INTO schemes (department_id, slug, title, category, target_audience, benefit_highlight, summary, benefits_list, eligibility_criteria, required_documents, application_instructions, min_age, max_age, max_income, official_url)
VALUES
  (
    (SELECT id FROM departments WHERE code = 'EDU'),
    'nsp-post-matric',
    'National Scholarship Portal (NSP) — Post-Matric Scholarship',
    'Education',
    'College & Diploma Students',
    'Tuition Waiver + Maintenance Allowance',
    'Single-window Central & State scholarship portal requiring Aadhaar OTR registration and Income Certificate.',
    JSON_ARRAY('Direct Benefit Transfer of tuition fee waiver', 'Monthly maintenance allowance'),
    JSON_ARRAY('Enrolled full-time in a recognized post-matric institution', 'Annual family income <= Rs. 2,50,000', 'Mandatory Aadhaar OTR'),
    JSON_ARRAY('Aadhaar OTR ID', 'Income Certificate', 'Bonafide Certificate', 'Previous Marksheet'),
    JSON_ARRAY('Obtain Income Certificate', 'Generate OTR on scholarships.gov.in', 'Apply via Scholarship Services'),
    17,
    28,
    250000.00,
    'https://scholarships.gov.in'
  )
ON DUPLICATE KEY UPDATE title = VALUES(title);

INSERT INTO announcements (title, category, badge_label, summary, published_by)
VALUES
  (
    'NSP Post-Matric Scholarship OTR & Renewal Window Open',
    'Deadlines',
    'Deadline',
    'Students applying on scholarships.gov.in should complete Aadhaar OTR eKYC and upload updated Income Certificates.',
    (SELECT id FROM users WHERE user_code = 'ADM-001')
  );
