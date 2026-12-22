package com.smartgov.store;

import com.smartgov.store.PortalModels.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArrayList;

/**
 * Thread-safe repository backing SmartGov AI REST controllers.
 * Seeded with BCrypt-hashed demo logins (zero plain-text password storage).
 */
@Service
public class SmartGovDataStore {
    public final List<UserRecord> users = new CopyOnWriteArrayList<>();
    public final List<ServiceItem> services = new CopyOnWriteArrayList<>();
    public final List<SchemeItem> schemes = new CopyOnWriteArrayList<>();
    public final List<ApplicationRecord> applications = new CopyOnWriteArrayList<>();
    public final List<AppointmentRecord> appointments = new CopyOnWriteArrayList<>();
    public final List<NotificationRecord> notifications = new CopyOnWriteArrayList<>();
    public final List<AnnouncementRecord> announcements = new CopyOnWriteArrayList<>();
    public final Map<String, List<Map<String, Object>>> chatHistories = new ConcurrentHashMap<>();

    public SmartGovDataStore(PasswordEncoder passwordEncoder) {
        seedUsers(passwordEncoder);
        services.addAll(CatalogSeed.createServices());
        schemes.addAll(CatalogSeed.createSchemes());
        seedAnnouncements();
        seedApplications();
        seedAppointments();
        seedNotifications();
    }

    private void seedUsers(PasswordEncoder encoder) {
        Map<String, Object> citProfile = new LinkedHashMap<>();
        citProfile.put("dob", "2003-06-14");
        citProfile.put("gender", "Female");
        citProfile.put("annualIncome", 180000);
        citProfile.put("occupation", "Student");
        citProfile.put("education", "B.E. Computer Science");
        citProfile.put("category", "OBC");
        citProfile.put("state", "Tamil Nadu");
        citProfile.put("district", "Chennai");
        citProfile.put("address", "42 Lakeview Road, Adyar, Chennai - 600020");

        users.add(new UserRecord(
                "CIT-1001", "Ananya Krishnan", "citizen@smartgov.demo", "9876543210",
                encoder.encode("Citizen@123"), "citizen", null, true, citProfile,
                "2026-11-01T09:00:00.000Z"
        ));
        users.add(new UserRecord(
                "OFF-204", "Rajesh Verma", "officer@smartgov.demo", "9811122334",
                encoder.encode("Officer@123"), "officer", "Revenue Department", true, new LinkedHashMap<>(),
                "2026-10-15T10:30:00.000Z"
        ));
        users.add(new UserRecord(
                "ADM-001", "Dr. Kavita Nair", "admin@smartgov.demo", "9800011223",
                encoder.encode("Admin@123"), "admin", "State E-Governance Mission", true, new LinkedHashMap<>(),
                "2026-10-01T08:00:00.000Z"
        ));
    }

    private void seedAnnouncements() {
        announcements.add(makeAnnouncement(
                "ann-1", "Deadlines", "Deadline", "warning", "15 Dec 2026",
                "NSP Post-Matric Scholarship OTR & Renewal Window Open",
                "Students applying on National Scholarship Portal (scholarships.gov.in) should complete Aadhaar OTR eKYC and upload updated Income Certificates."
        ));
        announcements.add(makeAnnouncement(
                "ann-2", "New Schemes", "New", "success", "01 Dec 2026",
                "Ayushman Bharat PM-JAY Coverage for Senior Citizens Aged 70+",
                "All citizens aged 70+ can now apply for Rs. 5 Lakh annual cashless health cover irrespective of family income."
        ));
        announcements.add(makeAnnouncement(
                "ann-3", "Updates", "Update", "info", "28 Nov 2026",
                "Extended Counter Hours for Driving Licence & RC Biometrics",
                "Regional Transport Offices now support Saturday morning appointment bookings from 9:00 AM to 1:00 PM."
        ));
    }

    private AnnouncementRecord makeAnnouncement(
            String id, String category, String badge, String tone, String date, String title, String summary
    ) {
        AnnouncementRecord a = new AnnouncementRecord();
        a.id = id;
        a.category = category;
        a.badge = badge;
        a.tone = tone;
        a.date = date;
        a.title = title;
        a.summary = summary;
        return a;
    }

    private void seedApplications() {
        ApplicationRecord a1 = new ApplicationRecord();
        a1.id = "SGV-2026-0104";
        a1.citizenId = "CIT-1001";
        a1.citizenName = "Ananya Krishnan";
        a1.serviceId = "income-certificate";
        a1.serviceTitle = "Income Certificate";
        a1.department = "Revenue Department";
        a1.submittedDate = "2026-11-24";
        a1.updatedDate = "2026-11-29";
        a1.status = "Additional Information Required";
        a1.officerRemarks = "Please upload a clearer scan of your latest salary slip or self-employed income declaration for NSP scholarship verification.";
        a1.formData = Map.of(
                "annualIncome", "180000",
                "earningMembers", "1",
                "occupation", "Self-Employed Tailoring",
                "purpose", "NSP Post-Matric Scholarship (scholarships.gov.in)"
        );
        ApplicationDoc d1 = new ApplicationDoc();
        d1.id = "DOC-901"; d1.type = "Applicant Identity Proof"; d1.fileName = "sample_aadhaar_masked.pdf";
        d1.size = "420 KB"; d1.status = "Verified"; d1.note = "Identity details match citizen profile."; d1.uploadedAt = "2026-11-24";
        ApplicationDoc d2 = new ApplicationDoc();
        d2.id = "DOC-902"; d2.type = "Salary Slip or Self-Employed Income Declaration"; d2.fileName = "sample_income_declaration.jpg";
        d2.size = "310 KB"; d2.status = "Rejected"; d2.note = "Scan is blurry; please re-upload clear PDF/JPG."; d2.uploadedAt = "2026-11-24";
        a1.documents.addAll(List.of(d1, d2));
        a1.timeline.addAll(List.of(
                new TimelineEntry("Submitted", "2026-11-24 10:15 AM", "Citizen Portal", "Application SGV-2026-0104 submitted with 2 supporting documents."),
                new TimelineEntry("Under Verification", "2026-11-26 02:30 PM", "Revenue Verification Desk", "Identity proof verified against citizen profile."),
                new TimelineEntry("Under Review", "2026-11-28 11:05 AM", "Officer Rajesh Verma", "Assigned to Revenue Inspector for income assessment."),
                new TimelineEntry("Additional Information Required", "2026-11-29 04:10 PM", "Officer Rajesh Verma", "Income declaration scan is unreadable; please re-upload clear PDF/JPG.")
        ));
        applications.add(a1);

        ApplicationRecord a2 = new ApplicationRecord();
        a2.id = "SGV-2026-0115";
        a2.citizenId = "CIT-1001";
        a2.citizenName = "Ananya Krishnan";
        a2.serviceId = "driving-licence-info";
        a2.serviceTitle = "Driving Licence Renewal (RTO)";
        a2.department = "Transport Department (RTO)";
        a2.submittedDate = "2026-11-29";
        a2.updatedDate = "2026-12-01";
        a2.status = "Under Verification";
        a2.officerRemarks = "Address proof received; biometric slot scheduled for 12 Dec 2026.";
        a2.formData = Map.of("dlServiceType", "DL Renewal", "dlNumber", "TN01 20180044129", "rtoCode", "Central RTO Zone-1");
        a2.timeline.add(new TimelineEntry("Submitted", "2026-11-29 11:10 AM", "Citizen Portal", "Driving Licence renewal application submitted."));
        a2.timeline.add(new TimelineEntry("Under Verification", "2026-12-01 09:45 AM", "Central RTO Desk", "Existing licence verified; awaiting biometric slot check-in."));
        applications.add(a2);

        ApplicationRecord a3 = new ApplicationRecord();
        a3.id = "SGV-2026-0098";
        a3.citizenId = "CIT-1001";
        a3.citizenName = "Ananya Krishnan";
        a3.serviceId = "scholarship-services";
        a3.serviceTitle = "NSP Scholarship Renewal";
        a3.department = "Higher Education Department";
        a3.submittedDate = "2026-11-18";
        a3.updatedDate = "2026-11-27";
        a3.status = "Under Review";
        a3.officerRemarks = "Institution bonafide and OTR verification completed; awaiting final sanction.";
        a3.formData = Map.of("institutionName", "State Engineering College", "courseName", "B.E. Computer Science - Final Year (OTR: 20260048192)", "lastPercentage", "86");
        a3.timeline.add(new TimelineEntry("Submitted", "2026-11-18 09:40 AM", "Citizen Portal", "Scholarship renewal application submitted."));
        a3.timeline.add(new TimelineEntry("Under Review", "2026-11-27 12:00 PM", "Scholarship Sanction Cell", "Final merit list and DBT validation in progress."));
        applications.add(a3);
    }

    private void seedAppointments() {
        AppointmentRecord apt1 = new AppointmentRecord();
        apt1.id = "APT-401"; apt1.citizenId = "CIT-1001"; apt1.citizenName = "Ananya Krishnan";
        apt1.officeId = "OFF-REV-1"; apt1.officeName = "Taluk Citizen Facilitation Center — Adyar";
        apt1.department = "Revenue Department"; apt1.applicationId = "SGV-2026-0104";
        apt1.date = "2026-12-08"; apt1.timeSlot = "10:30 AM - 11:00 AM";
        apt1.purpose = "Original income document verification"; apt1.status = "Booked";
        appointments.add(apt1);

        AppointmentRecord apt2 = new AppointmentRecord();
        apt2.id = "APT-389"; apt2.citizenId = "CIT-1001"; apt2.citizenName = "Ananya Krishnan";
        apt2.officeId = "OFF-RTO-1"; apt2.officeName = "Regional Transport Office (RTO Zone-1)";
        apt2.department = "Transport Department (RTO)"; apt2.applicationId = "SGV-2026-0115";
        apt2.date = "2026-12-12"; apt2.timeSlot = "02:00 PM - 02:30 PM";
        apt2.purpose = "Driving Licence biometric renewal"; apt2.status = "Booked";
        appointments.add(apt2);
    }

    private void seedNotifications() {
        notifications.add(makeNotification(
                "NOTIF-1", "CIT-1001", "Additional Information Required — SGV-2026-0104",
                "Revenue Officer requested a clearer scan of your Income Declaration document.",
                "Application", "/citizen/applications/SGV-2026-0104", false
        ));
        notifications.add(makeNotification(
                "NOTIF-2", "CIT-1001", "Upcoming Office Appointment Reminder",
                "Your Revenue Department slot (APT-401) is scheduled for 08 Dec 2026 at 10:30 AM.",
                "Appointment", "/citizen/appointments", false
        ));
        notifications.add(makeNotification(
                "NOTIF-OFF-1", "OFF-204", "New Application Assigned — SGV-2026-0104",
                "Income Certificate application requires follow-up verification.",
                "Application", "/officer/applications/SGV-2026-0104", false
        ));
    }

    public NotificationRecord makeNotification(
            String id, String userId, String title, String message, String type, String relatedRoute, boolean isRead
    ) {
        NotificationRecord n = new NotificationRecord();
        n.id = id;
        n.userId = userId;
        n.title = title;
        n.message = message;
        n.type = type;
        n.relatedRoute = relatedRoute;
        n.isRead = isRead;
        n.createdAt = Instant.now().toString();
        return n;
    }

    public NotificationRecord createNotification(String userId, String title, String message, String type, String relatedRoute) {
        NotificationRecord n = makeNotification(
                "NOTIF-" + System.currentTimeMillis() + "-" + (100 + new Random().nextInt(899)),
                userId, title, message, type, relatedRoute, false
        );
        notifications.add(0, n);
        return n;
    }

    public UserRecord findUserById(String id) {
        return users.stream().filter(u -> u.id().equals(id)).findFirst().orElse(null);
    }

    public UserRecord findUserByEmail(String email) {
        if (email == null) return null;
        String norm = email.trim().toLowerCase();
        return users.stream().filter(u -> u.email().equalsIgnoreCase(norm)).findFirst().orElse(null);
    }
}
