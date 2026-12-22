package com.smartgov.store;

import com.fasterxml.jackson.annotation.JsonIgnore;

import java.util.List;
import java.util.Map;
import java.util.concurrent.CopyOnWriteArrayList;

public class PortalModels {

    public static class UserRecord {
        private final String id;
        private String fullName;
        private final String email;
        private String phone;
        @JsonIgnore
        private String passwordHash;
        private final String role;
        private final String department;
        private boolean isActive;
        private Map<String, Object> profile;
        private final String createdAt;

        public UserRecord(
                String id,
                String fullName,
                String email,
                String phone,
                String passwordHash,
                String role,
                String department,
                boolean isActive,
                Map<String, Object> profile,
                String createdAt
        ) {
            this.id = id;
            this.fullName = fullName;
            this.email = email;
            this.phone = phone;
            this.passwordHash = passwordHash;
            this.role = role;
            this.department = department;
            this.isActive = isActive;
            this.profile = profile;
            this.createdAt = createdAt;
        }

        public String id() { return id; }
        public String getId() { return id; }
        public String fullName() { return fullName; }
        public String getFullName() { return fullName; }
        public void setFullName(String fullName) { this.fullName = fullName; }
        public String email() { return email; }
        public String getEmail() { return email; }
        public String getPhone() { return phone; }
        public void setPhone(String phone) { this.phone = phone; }
        @JsonIgnore
        public String getPasswordHash() { return passwordHash; }
        public void setPasswordHash(String passwordHash) { this.passwordHash = passwordHash; }
        public String role() { return role; }
        public String getRole() { return role; }
        public String department() { return department; }
        public String getDepartment() { return department; }
        public boolean isActive() { return isActive; }
        public boolean getIsActive() { return isActive; }
        public void setActive(boolean active) { isActive = active; }
        public Map<String, Object> getProfile() { return profile; }
        public void setProfile(Map<String, Object> profile) { this.profile = profile; }
        public String getCreatedAt() { return createdAt; }
    }

    public static class ServiceItem {
        public String id;
        public String title;
        public String category;
        public String department;
        public String sla;
        public String fee;
        public String shortDescription;
        public List<String> eligibility;
        public List<String> requiredDocuments;
        public List<String> instructions;
        public List<Map<String, Object>> formFields;
        public String url;
        public boolean isActive = true;
    }

    public static class SchemeRules {
        public int minAge;
        public int maxAge;
        public double maxIncome;
        public boolean requiresStudent;
        public List<String> occupations;
        public List<String> targetLocations;
        public List<String> categories;
        public List<String> genders;
    }

    public static class SchemeItem {
        public String id;
        public String title;
        public String category;
        public String ministry;
        public String benefit;
        public String audience;
        public String officialUrl;
        public String summary;
        public List<String> eligibilityCriteria;
        public List<String> benefitsList;
        public List<String> requiredDocuments;
        public List<String> applicationInstructions;
        public List<String> relatedIds;
        public String deadlineNote;
        public String url;
        public boolean isActive = true;
        public SchemeRules rules;
    }

    public static class ApplicationDoc {
        public String id;
        public String type;
        public String fileName;
        public String size;
        public String status;
        public String note;
        public String uploadedAt;
    }

    public static class TimelineEntry {
        public String status;
        public String date;
        public String actor;
        public String note;

        public TimelineEntry(String status, String date, String actor, String note) {
            this.status = status;
            this.date = date;
            this.actor = actor;
            this.note = note;
        }
    }

    public static class ApplicationRecord {
        public String id;
        public String citizenId;
        public String citizenName;
        public String serviceId;
        public String serviceTitle;
        public String department;
        public String submittedDate;
        public String updatedDate;
        public String status;
        public String officerRemarks;
        public Map<String, Object> formData;
        public List<ApplicationDoc> documents = new CopyOnWriteArrayList<>();
        public List<TimelineEntry> timeline = new CopyOnWriteArrayList<>();
    }

    public static class AppointmentRecord {
        public String id;
        public String citizenId;
        public String citizenName;
        public String officeId;
        public String officeName;
        public String department;
        public String applicationId;
        public String date;
        public String timeSlot;
        public String purpose;
        public String status;
    }

    public static class NotificationRecord {
        public String id;
        public String userId;
        public String title;
        public String message;
        public String type;
        public String relatedRoute;
        public boolean isRead;
        public String createdAt;

        public boolean getIsRead() { return isRead; }
    }

    public static class AnnouncementRecord {
        public String id;
        public String category;
        public String badge;
        public String tone;
        public String date;
        public String title;
        public String summary;
    }
}
