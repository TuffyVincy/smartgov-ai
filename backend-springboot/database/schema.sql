-- ============================================================================
-- SmartGov AI — MySQL 8.0 Normalized Relational Schema (3NF)
-- Engine: InnoDB | Charset: utf8mb4
-- ============================================================================

CREATE DATABASE IF NOT EXISTS smartgov_ai
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE smartgov_ai;

-- ----------------------------------------------------------------------------
-- 1. DEPARTMENTS (Normalized lookup entity referenced by Users, Services, etc.)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS departments (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(20) NOT NULL,
  name VARCHAR(120) NOT NULL,
  description VARCHAR(500) NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_departments_code UNIQUE (code),
  CONSTRAINT uq_departments_name UNIQUE (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 2. USERS (Citizens, Government Officers, Administrators)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_code VARCHAR(30) NOT NULL,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('citizen', 'officer', 'admin') NOT NULL DEFAULT 'citizen',
  department_id BIGINT UNSIGNED NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT uq_users_code UNIQUE (user_code),
  CONSTRAINT uq_users_email UNIQUE (email),
  CONSTRAINT fk_users_department
    FOREIGN KEY (department_id) REFERENCES departments(id)
    ON UPDATE CASCADE ON DELETE SET NULL,
  INDEX idx_users_role_active (role, is_active),
  INDEX idx_users_department (department_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 3. CITIZEN PROFILES (1:1 extension of users for demographic & AI matching)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS citizen_profiles (
  user_id BIGINT UNSIGNED PRIMARY KEY,
  date_of_birth DATE NULL,
  gender ENUM('Female', 'Male', 'Other', 'Prefer Not to Say') NULL,
  annual_income DECIMAL(12, 2) NULL,
  occupation VARCHAR(100) NULL,
  education_level VARCHAR(100) NULL,
  social_category ENUM('General', 'OBC', 'SC', 'ST', 'EWS') NULL,
  state_name VARCHAR(80) NULL,
  district_name VARCHAR(80) NULL,
  residential_address VARCHAR(300) NULL,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_profiles_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT chk_profiles_income CHECK (annual_income IS NULL OR annual_income >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 4. SERVICES (Government services catalog)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS services (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  department_id BIGINT UNSIGNED NOT NULL,
  slug VARCHAR(120) NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80) NOT NULL,
  short_description VARCHAR(500) NOT NULL,
  eligibility_info JSON NOT NULL,
  required_documents JSON NOT NULL,
  application_instructions JSON NOT NULL,
  form_schema JSON NOT NULL,
  sla_days INT UNSIGNED NOT NULL DEFAULT 5,
  fee_amount DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  fee_label VARCHAR(80) NOT NULL DEFAULT 'Free',
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT uq_services_slug UNIQUE (slug),
  CONSTRAINT fk_services_department
    FOREIGN KEY (department_id) REFERENCES departments(id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT chk_services_sla CHECK (sla_days > 0),
  CONSTRAINT chk_services_fee CHECK (fee_amount >= 0),
  INDEX idx_services_cat_active (category, is_active),
  INDEX idx_services_dept (department_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 5. SCHEMES (Government welfare schemes & structured eligibility)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS schemes (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  department_id BIGINT UNSIGNED NOT NULL,
  slug VARCHAR(120) NOT NULL,
  title VARCHAR(160) NOT NULL,
  category VARCHAR(80) NOT NULL,
  target_audience VARCHAR(120) NOT NULL,
  benefit_highlight VARCHAR(120) NOT NULL,
  summary VARCHAR(500) NOT NULL,
  benefits_list JSON NOT NULL,
  eligibility_criteria JSON NOT NULL,
  required_documents JSON NOT NULL,
  application_instructions JSON NOT NULL,
  min_age TINYINT UNSIGNED NULL,
  max_age TINYINT UNSIGNED NULL,
  max_income DECIMAL(12, 2) NULL,
  official_url VARCHAR(255) NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT uq_schemes_slug UNIQUE (slug),
  CONSTRAINT fk_schemes_department
    FOREIGN KEY (department_id) REFERENCES departments(id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT chk_schemes_age CHECK (min_age IS NULL OR max_age IS NULL OR min_age <= max_age),
  CONSTRAINT chk_schemes_income CHECK (max_income IS NULL OR max_income >= 0),
  INDEX idx_schemes_filter (is_active, category, max_income),
  INDEX idx_schemes_dept (department_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 6. APPLICATIONS (Citizen service submissions & workflow status)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS applications (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  reference_number VARCHAR(32) NOT NULL,
  citizen_id BIGINT UNSIGNED NOT NULL,
  service_id BIGINT UNSIGNED NOT NULL,
  department_id BIGINT UNSIGNED NOT NULL,
  form_data JSON NOT NULL,
  current_status ENUM(
    'Submitted',
    'Under Verification',
    'Under Review',
    'Additional Information Required',
    'Approved',
    'Rejected'
  ) NOT NULL DEFAULT 'Submitted',
  officer_remarks VARCHAR(500) NULL,
  submitted_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT uq_applications_ref UNIQUE (reference_number),
  CONSTRAINT fk_applications_citizen
    FOREIGN KEY (citizen_id) REFERENCES users(id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_applications_service
    FOREIGN KEY (service_id) REFERENCES services(id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_applications_department
    FOREIGN KEY (department_id) REFERENCES departments(id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  INDEX idx_applications_citizen_status (citizen_id, current_status, submitted_at),
  INDEX idx_applications_dept_status (department_id, current_status, submitted_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 7. APPLICATION DOCUMENTS (Uploaded & verified proofs per application)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS application_documents (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  application_id BIGINT UNSIGNED NOT NULL,
  uploaded_by BIGINT UNSIGNED NOT NULL,
  document_type VARCHAR(120) NOT NULL,
  document_category ENUM(
    'Identity Proof',
    'Address Proof',
    'Income Proof',
    'Education',
    'Vehicle / Property',
    'Other'
  ) NOT NULL DEFAULT 'Other',
  original_filename VARCHAR(255) NOT NULL,
  stored_filename VARCHAR(255) NOT NULL,
  mime_type ENUM('application/pdf', 'image/jpeg', 'image/png') NOT NULL,
  file_size_bytes INT UNSIGNED NOT NULL,
  verification_status ENUM('Pending', 'Verified', 'Rejected') NOT NULL DEFAULT 'Pending',
  reviewer_note VARCHAR(300) NULL,
  reviewed_by BIGINT UNSIGNED NULL,
  uploaded_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  reviewed_at TIMESTAMP NULL,
  CONSTRAINT uq_app_docs_stored UNIQUE (stored_filename),
  CONSTRAINT fk_app_docs_application
    FOREIGN KEY (application_id) REFERENCES applications(id)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_app_docs_uploader
    FOREIGN KEY (uploaded_by) REFERENCES users(id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_app_docs_reviewer
    FOREIGN KEY (reviewed_by) REFERENCES users(id)
    ON UPDATE CASCADE ON DELETE SET NULL,
  CONSTRAINT chk_app_docs_size CHECK (file_size_bytes > 0 AND file_size_bytes <= 5242880),
  INDEX idx_app_docs_app_status (application_id, verification_status),
  INDEX idx_app_docs_uploader (uploaded_by, document_category)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 8. APPLICATION STATUS HISTORY (Normalized timeline & audit trail)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS application_status_history (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  application_id BIGINT UNSIGNED NOT NULL,
  status ENUM(
    'Submitted',
    'Under Verification',
    'Under Review',
    'Additional Information Required',
    'Approved',
    'Rejected'
  ) NOT NULL,
  remarks VARCHAR(500) NULL,
  changed_by BIGINT UNSIGNED NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_history_application
    FOREIGN KEY (application_id) REFERENCES applications(id)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_history_actor
    FOREIGN KEY (changed_by) REFERENCES users(id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  INDEX idx_history_app_time (application_id, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 9. OFFICER ASSIGNMENTS (Tracks which officer handles each application)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS officer_assignments (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  application_id BIGINT UNSIGNED NOT NULL,
  officer_id BIGINT UNSIGNED NOT NULL,
  assigned_by BIGINT UNSIGNED NULL,
  assignment_status ENUM('Active', 'Reassigned', 'Completed') NOT NULL DEFAULT 'Active',
  assignment_note VARCHAR(300) NULL,
  assigned_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  completed_at TIMESTAMP NULL,
  CONSTRAINT fk_assign_application
    FOREIGN KEY (application_id) REFERENCES applications(id)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_assign_officer
    FOREIGN KEY (officer_id) REFERENCES users(id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_assign_admin
    FOREIGN KEY (assigned_by) REFERENCES users(id)
    ON UPDATE CASCADE ON DELETE SET NULL,
  INDEX idx_assign_officer_active (officer_id, assignment_status, assigned_at),
  INDEX idx_assign_application (application_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 10. OFFICES & APPOINTMENTS (Counter slot booking & double-booking checks)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS offices (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  office_code VARCHAR(30) NOT NULL,
  department_id BIGINT UNSIGNED NOT NULL,
  name VARCHAR(160) NOT NULL,
  address VARCHAR(255) NOT NULL,
  slot_capacity TINYINT UNSIGNED NOT NULL DEFAULT 3,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  CONSTRAINT uq_offices_code UNIQUE (office_code),
  CONSTRAINT fk_offices_department
    FOREIGN KEY (department_id) REFERENCES departments(id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT chk_offices_capacity CHECK (slot_capacity > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS appointments (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  booking_code VARCHAR(32) NOT NULL,
  citizen_id BIGINT UNSIGNED NOT NULL,
  office_id BIGINT UNSIGNED NOT NULL,
  department_id BIGINT UNSIGNED NOT NULL,
  application_id BIGINT UNSIGNED NULL,
  appointment_date DATE NOT NULL,
  time_slot VARCHAR(40) NOT NULL,
  purpose VARCHAR(255) NOT NULL,
  status ENUM('Booked', 'Completed', 'Cancelled', 'No-Show') NOT NULL DEFAULT 'Booked',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT uq_appointments_code UNIQUE (booking_code),
  CONSTRAINT fk_appointments_citizen
    FOREIGN KEY (citizen_id) REFERENCES users(id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_appointments_office
    FOREIGN KEY (office_id) REFERENCES offices(id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_appointments_department
    FOREIGN KEY (department_id) REFERENCES departments(id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_appointments_application
    FOREIGN KEY (application_id) REFERENCES applications(id)
    ON UPDATE CASCADE ON DELETE SET NULL,
  INDEX idx_appointments_slot_cap (office_id, appointment_date, time_slot, status),
  INDEX idx_appointments_citizen_conflict (citizen_id, appointment_date, time_slot, status),
  INDEX idx_appointments_dept_date (department_id, appointment_date, status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 11. NOTIFICATIONS (User-targeted alerts for Citizen and Officer portals)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS notifications (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL,
  title VARCHAR(180) NOT NULL,
  message VARCHAR(500) NOT NULL,
  type ENUM('Application', 'Appointment', 'System') NOT NULL DEFAULT 'System',
  related_route VARCHAR(255) NULL,
  is_read TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_notifications_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON UPDATE CASCADE ON DELETE CASCADE,
  INDEX idx_notifications_inbox (user_id, is_read, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 12. CHAT HISTORY (AI Assistant conversation logs with grounded references)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS chat_history (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  session_id VARCHAR(64) NOT NULL,
  user_id BIGINT UNSIGNED NULL,
  sender ENUM('user', 'assistant') NOT NULL,
  message_text TEXT NOT NULL,
  referenced_service_ids JSON NULL,
  referenced_scheme_ids JSON NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_chat_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON UPDATE CASCADE ON DELETE SET NULL,
  INDEX idx_chat_session (session_id, created_at),
  INDEX idx_chat_user (user_id, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 13. ANNOUNCEMENTS (Public portal notices published by Administrators)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS announcements (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(180) NOT NULL,
  category ENUM('Deadlines', 'New Schemes', 'Updates') NOT NULL DEFAULT 'Updates',
  badge_label VARCHAR(30) NOT NULL,
  summary VARCHAR(500) NOT NULL,
  published_by BIGINT UNSIGNED NOT NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  published_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  expires_at DATE NULL,
  CONSTRAINT fk_announcements_publisher
    FOREIGN KEY (published_by) REFERENCES users(id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  INDEX idx_announcements_active (is_active, category, published_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
