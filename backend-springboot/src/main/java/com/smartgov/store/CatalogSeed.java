package com.smartgov.store;

import com.smartgov.store.PortalModels.SchemeItem;
import com.smartgov.store.PortalModels.SchemeRules;
import com.smartgov.store.PortalModels.ServiceItem;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

/**
 * Verified catalog of 12 Government Services and 7 real Indian Central Government Schemes.
 */
public final class CatalogSeed {
    private CatalogSeed() {}

    private static Map<String, Object> field(String name, String label, String type, boolean required, String placeholder) {
        return Map.of(
                "name", name,
                "label", label,
                "type", type,
                "required", required,
                "placeholder", placeholder
        );
    }

    private static Map<String, Object> selectField(String name, String label, List<String> options) {
        return Map.of(
                "name", name,
                "label", label,
                "type", "select",
                "required", true,
                "options", options
        );
    }

    private static ServiceItem service(
            String id,
            String title,
            String category,
            String department,
            String sla,
            String fee,
            String desc,
            List<String> eligibility,
            List<String> docs,
            List<String> instructions,
            List<Map<String, Object>> fields
    ) {
        ServiceItem s = new ServiceItem();
        s.id = id;
        s.title = title;
        s.category = category;
        s.department = department;
        s.sla = sla;
        s.fee = fee;
        s.shortDescription = desc;
        s.eligibility = eligibility;
        s.requiredDocuments = docs;
        s.instructions = instructions;
        s.formFields = fields;
        s.url = "/services/" + id;
        s.isActive = true;
        return s;
    }

    public static List<ServiceItem> createServices() {
        List<ServiceItem> list = new ArrayList<>();
        list.add(service(
                "birth-certificate", "Birth Certificate", "Certificates", "Municipal Administration",
                "3 Working Days", "Free (within 21 days)",
                "Register newborn birth details digitally and obtain a QR-verified official birth certificate.",
                List.of("Birth must have occurred within the municipal or panchayat jurisdiction.", "Parents or authorized hospital representative may apply."),
                List.of("Hospital Discharge / Birth Summary Slip", "Parents Identity Proof (Aadhaar / Passport)", "Address Proof of Parents"),
                List.of("Verify child name, date of birth, and hospital registration details.", "Upload clear PDF or JPG scans of the hospital slip and parent IDs.", "Download the digitally signed certificate once marked Approved."),
                List.of(
                        field("childName", "Child Full Name", "text", true, "e.g., Aarav Sharma"),
                        field("dob", "Date of Birth", "date", true, ""),
                        field("hospitalName", "Hospital / Birth Place", "text", true, "City General Hospital"),
                        field("parentNames", "Mother & Father Names", "text", true, "Meera Sharma & Rohan Sharma")
                )
        ));
        list.add(service(
                "death-certificate", "Death Certificate", "Certificates", "Municipal Administration",
                "3 Working Days", "Free (within 21 days)",
                "Official registration and issuance of death certificates for legal, insurance, and inheritance purposes.",
                List.of("Immediate family member, legal heir, or hospital authority may submit."),
                List.of("Medical Cause of Death Certificate (Form 4 / 4A)", "Deceased Identity Proof", "Applicant Identity Proof & Relationship Declaration"),
                List.of("Enter accurate date, place, and cause of death details.", "Attach hospital medical certificate and applicant ID proof."),
                List.of(
                        field("deceasedName", "Name of Deceased", "text", true, "Full legal name"),
                        field("dateOfDeath", "Date of Death", "date", true, ""),
                        field("placeOfDeath", "Place / Hospital Name", "text", true, "Hospital or residence address"),
                        field("applicantRelation", "Applicant Relationship", "text", true, "e.g., Son / Daughter / Spouse")
                )
        ));
        list.add(service(
                "income-certificate", "Income Certificate", "Certificates", "Revenue Department",
                "5 Working Days", "₹30",
                "Official annual family income verification required for scholarships, fee concessions, and welfare subsidies.",
                List.of("Applicant must be a resident of the state/district.", "Annual household income from all sources must be declared accurately."),
                List.of("Applicant Identity Proof", "Current Address / Ration Card Proof", "Salary Slip or Self-Employed Income Declaration"),
                List.of("Enter total annual household income across all earning members.", "Upload income proof and residence verification.", "Revenue Inspector verifies details before approval."),
                List.of(
                        field("annualIncome", "Total Annual Family Income (₹)", "number", true, "e.g., 180000"),
                        field("earningMembers", "Number of Earning Members", "number", true, "e.g., 1"),
                        field("occupation", "Primary Household Occupation", "text", true, "e.g., Agriculture / Private Job"),
                        field("purpose", "Purpose of Certificate", "text", true, "e.g., NSP Post-Matric Scholarship")
                )
        ));
        list.add(service(
                "community-certificate", "Community Certificate", "Certificates", "Revenue Department",
                "7 Working Days", "₹30",
                "Official caste/community status verification for educational reservations and government benefits.",
                List.of("Applicant must belong to a notified community category.", "Permanent residence proof in the applying taluk/district is required."),
                List.of("Parent Community Certificate (if available)", "School Transfer Certificate / Birth Certificate", "Residence Proof & Identity Card"),
                List.of("Select the exact community category and sub-caste name.", "Upload parent proof or school records showing community."),
                List.of(
                        selectField("communityCategory", "Category", List.of("OBC", "SC", "ST", "EWS", "General")),
                        field("subCaste", "Community / Sub-Caste Name", "text", true, "Enter notified community name"),
                        field("fatherName", "Father / Guardian Name", "text", true, "Full name")
                )
        ));
        list.add(service(
                "residence-certificate", "Residence Certificate", "Certificates", "Revenue Department",
                "5 Working Days", "₹30",
                "Domicile and continuous residency verification for state admissions, jobs, and civic benefits.",
                List.of("Applicant must have resided continuously at the stated address for the required duration (typically 3+ years)."),
                List.of("Identity Proof", "Utility Bill / Rental Agreement / Property Tax Receipt", "Self-Declaration of Continuous Stay"),
                List.of("Provide complete residential address and years of stay.", "Upload utility bill or registered rental proof.", "Track verification status online."),
                List.of(
                        field("yearsOfStay", "Years at Current Address", "number", true, "e.g., 8"),
                        field("fullAddress", "Complete Residential Address", "text", true, "House No, Street, District, PIN"),
                        field("purpose", "Purpose", "text", true, "e.g., State Quota Admission")
                )
        ));
        list.add(service(
                "marriage-certificate", "Marriage Certificate", "Certificates", "Registration Department",
                "7 Working Days", "₹100",
                "Legal registration of marriage and issuance of an official marriage registration certificate.",
                List.of("Both partners must meet minimum legal marriage age requirements.", "At least one spouse must reside in the registration jurisdiction."),
                List.of("Age & Identity Proofs of Both Spouses", "Wedding Invitation / Ceremony Photograph", "Joint Declaration & Witness ID Proofs"),
                List.of("Fill spouse details, marriage date, and venue information.", "Upload identity proofs and ceremony evidence."),
                List.of(
                        field("spouseOneName", "Partner 1 Full Name", "text", true, "Full legal name"),
                        field("spouseTwoName", "Partner 2 Full Name", "text", true, "Full legal name"),
                        field("marriageDate", "Date of Marriage", "date", true, ""),
                        field("venue", "Place / Venue of Marriage", "text", true, "City & venue name")
                )
        ));
        list.add(service(
                "pension-services", "Pension Services", "Welfare & Pensions", "Social Welfare Department",
                "10 Working Days", "Free",
                "Apply for Old Age (IGNOAPS), Widow, or Disability social security pension and submit annual verification.",
                List.of("Old Age Pension: Age 60+ with BPL/low income status.", "Widow / Disability Pension: Valid supporting medical or legal certificate."),
                List.of("Age Proof / Identity Card", "Bank Passbook Front Page (for DBT)", "Income Certificate / BPL Card / Disability Certificate"),
                List.of("Select pension category and confirm bank account IFSC details.", "Upload age, bank, and eligibility proofs."),
                List.of(
                        selectField("pensionType", "Pension Category", List.of("IGNOAPS Old Age Pension", "Widow Pension (IGNWPS)", "Disability Pension (IGNDPS)")),
                        field("bankAccount", "Bank Account Number (Last 4 Digits)", "text", true, "e.g., 4821"),
                        field("ifscCode", "Bank IFSC Code", "text", true, "e.g., SBIN0001234")
                )
        ));
        list.add(service(
                "scholarship-services", "Scholarship Services", "Education", "Higher Education Department",
                "14 Working Days", "Free",
                "Unified application window for NSP Pre-Matric, Post-Matric, and Merit-cum-Means student scholarships.",
                List.of("Enrolled in a recognized school, college, or university with OTR ID.", "Meets academic attendance and family income criteria."),
                List.of("Institution Bonafide Certificate", "Previous Year Marksheet", "Valid Income Certificate & Bank Details"),
                List.of("Generate your OTR number on scholarships.gov.in and enter institution code.", "Upload bonafide letter, marksheet, and income certificate."),
                List.of(
                        field("institutionName", "School / College Name", "text", true, "State Engineering College"),
                        field("courseName", "Course & Year", "text", true, "B.E. Computer Science - Final Year"),
                        field("lastPercentage", "Previous Academic Score (%)", "number", true, "e.g., 84")
                )
        ));
        list.add(service(
                "property-tax", "Property Tax", "Municipal & Tax", "Municipal Administration",
                "Instant / 2 Days", "Based on Assessment",
                "Assess annual municipal property tax, update ownership mutations, and download tax receipts.",
                List.of("Property owners or authorized tenants within municipal limits."),
                List.of("Property Assessment / PID Number", "Previous Tax Receipt or Sale Deed"),
                List.of("Enter Property ID (PID) and built-up area details.", "Review calculated tax statement and receipt confirmation."),
                List.of(
                        field("propertyId", "Property Assessment ID (PID)", "text", true, "e.g., MUN-PID-88412"),
                        field("wardNumber", "Municipal Ward / Zone", "text", true, "e.g., Ward 14"),
                        field("builtUpArea", "Built-Up Area (sq. ft.)", "number", true, "e.g., 1250")
                )
        ));
        list.add(service(
                "water-services", "Water Services", "Municipal & Tax", "Water Supply & Sewerage Board",
                "7 Working Days", "₹250 Connection Fee",
                "Apply for a new domestic water tap connection, meter inspection, or billing correction.",
                List.of("Residential or commercial premises within municipal water distribution lines."),
                List.of("Property Ownership / Rental NOC", "Latest Property Tax Receipt", "Applicant Identity Proof"),
                List.of("Select connection request type and property address.", "Attach ownership proof and tax receipt."),
                List.of(
                        selectField("requestType", "Service Type", List.of("New Domestic Connection", "Meter Replacement", "Billing Correction")),
                        field("premisesAddress", "Premises Address", "text", true, "Door No, Street, Area"),
                        field("consumerNo", "Existing Consumer No (if any)", "text", false, "Optional for new connection")
                )
        ));
        list.add(service(
                "driving-licence-info", "Driving Licence Information", "Transport", "Transport Department (RTO)",
                "7 Working Days", "₹200",
                "Apply for learner licence slots, driving licence renewal, address updates, or duplicate DL issuance.",
                List.of("Applicant must be 18+ years old (16+ for gearless < 50cc).", "Valid medical fitness form required for applicants aged 40+."),
                List.of("Age & Address Proof", "Existing Driving Licence (for renewal/duplicate)", "Form 1A Medical Certificate (if age >= 40)"),
                List.of("Select licence service type and RTO zone.", "Upload identity/address proofs and existing DL scan.", "Book an RTO biometric/test appointment slot."),
                List.of(
                        selectField("dlServiceType", "Licence Service", List.of("New Learner Licence", "DL Renewal", "Address Change", "Duplicate DL")),
                        field("dlNumber", "Existing DL Number (if applicable)", "text", false, "e.g., TN01 20190012345"),
                        field("rtoCode", "Preferred RTO Office", "text", true, "e.g., Central RTO Zone-1")
                )
        ));
        list.add(service(
                "vehicle-registration", "Vehicle Registration", "Transport", "Transport Department (RTO)",
                "10 Working Days", "₹600 + Road Tax",
                "Manage RC ownership transfer, hypothecation termination, address update, and fitness renewal.",
                List.of("Registered vehicle owner or transferee with valid insurance and PUC."),
                List.of("Registration Certificate (RC)", "Valid Motor Insurance & Pollution Under Control (PUC)", "Form 29/30 (for Ownership Transfer)"),
                List.of("Enter Vehicle Registration Number and Chassis last 5 digits.", "Upload RC, insurance, and PUC certificates."),
                List.of(
                        field("vehicleNumber", "Vehicle Registration Number", "text", true, "e.g., KA01AB1234"),
                        field("chassisLast5", "Chassis Number (Last 5 Digits)", "text", true, "e.g., 98421"),
                        selectField("rcServiceType", "RC Request Type", List.of("Ownership Transfer", "Hypothecation Termination", "RC Renewal", "Address Update"))
                )
        ));
        return list;
    }

    private static SchemeRules rules(
            int minAge, int maxAge, double maxIncome, boolean requiresStudent,
            List<String> occupations, List<String> locations, List<String> categories, List<String> genders
    ) {
        SchemeRules r = new SchemeRules();
        r.minAge = minAge;
        r.maxAge = maxAge;
        r.maxIncome = maxIncome;
        r.requiresStudent = requiresStudent;
        r.occupations = occupations;
        r.targetLocations = locations;
        r.categories = categories;
        r.genders = genders;
        return r;
    }

    public static List<SchemeItem> createSchemes() {
        List<SchemeItem> list = new ArrayList<>();

        SchemeItem nsp = new SchemeItem();
        nsp.id = "nsp-post-matric";
        nsp.title = "National Scholarship Portal (NSP) — Post-Matric Scholarship";
        nsp.category = "Education";
        nsp.ministry = "Ministry of Education / Social Justice";
        nsp.benefit = "Tuition Waiver + Maintenance Allowance";
        nsp.audience = "College & Diploma Students";
        nsp.officialUrl = "https://scholarships.gov.in";
        nsp.summary = "Single-window Central & State scholarship portal requiring Aadhaar OTR registration and verified Income Certificate (typically up to Rs. 2,50,000/year).";
        nsp.eligibilityCriteria = List.of("Must be enrolled full-time in a recognized post-matric school, college, or university.", "Annual household income generally within Rs. 2,50,000.", "Mandatory One Time Registration (OTR) number using Aadhaar/APAAR ID and eKYC.");
        nsp.benefitsList = List.of("Direct Benefit Transfer (DBT) of tuition fee waiver and monthly maintenance allowance.", "Unified tracking across Central, State, and UGC scholarship schemes.");
        nsp.requiredDocuments = List.of("One Time Registration (OTR) ID & Aadhaar eKYC", "Valid Income Certificate (Revenue Department)", "Institution Bonafide Certificate & Previous Marksheet", "Aadhaar-seeded Bank Account Passbook");
        nsp.applicationInstructions = List.of("Obtain an Income Certificate and Residence Certificate from SmartGov Services.", "Generate your OTR number on scholarships.gov.in using Aadhaar/APAAR.", "Apply via Scholarship Services and upload bonafide and income documents.");
        nsp.relatedIds = List.of("pmkvy-skill-india", "pm-mudra-yojana");
        nsp.deadlineNote = "Verify current semester OTR & renewal cutoffs at scholarships.gov.in.";
        nsp.url = "/schemes/nsp-post-matric";
        nsp.rules = rules(17, 28, 250000, true, List.of("student"), List.of("all"), List.of("all"), List.of("all"));
        list.add(nsp);

        SchemeItem kisan = new SchemeItem();
        kisan.id = "pm-kisan";
        kisan.title = "PM-KISAN (Pradhan Mantri Kisan Samman Nidhi)";
        kisan.category = "Agriculture";
        kisan.ministry = "Ministry of Agriculture & Farmers Welfare";
        kisan.benefit = "Rs. 6,000 / year DBT";
        kisan.audience = "Landholding Farmer Families";
        kisan.officialUrl = "https://pmkisan.gov.in";
        kisan.summary = "Central income support scheme providing Rs. 6,000 annually in three equal Rs. 2,000 installments directly to eligible landholding farmer bank accounts.";
        kisan.eligibilityCriteria = List.of("Indian citizen belonging to a landholding farmer family with cultivable land registered in their name.", "Mandatory Aadhaar seeding with bank account and completed eKYC.");
        kisan.benefitsList = List.of("Rs. 6,000 per year paid in three equal installments of Rs. 2,000 via Direct Benefit Transfer.");
        kisan.requiredDocuments = List.of("Aadhaar Card (with eKYC completed)", "Cultivable Land Ownership Record (Patta / Khata)", "Aadhaar-linked Bank Account Details");
        kisan.applicationInstructions = List.of("Verify land ownership records and ensure bank account is Aadhaar-seeded.", "Complete eKYC through pmkisan.gov.in or your local Revenue facilitation counter.");
        kisan.relatedIds = List.of("pm-mudra-yojana", "ayushman-bharat-pmjay");
        kisan.deadlineNote = "Open year-round for eligible landholding farmer families at pmkisan.gov.in.";
        kisan.url = "/schemes/pm-kisan";
        kisan.rules = rules(18, 80, 400000, false, List.of("farmer", "agriculture"), List.of("all"), List.of("all"), List.of("all"));
        list.add(kisan);

        SchemeItem pmjay = new SchemeItem();
        pmjay.id = "ayushman-bharat-pmjay";
        pmjay.title = "Ayushman Bharat — PM-JAY (Jan Arogya Yojana)";
        pmjay.category = "Healthcare";
        pmjay.ministry = "Ministry of Health & Family Welfare";
        pmjay.benefit = "Rs. 5,00,000 / family / year";
        pmjay.audience = "Eligible Households & Seniors 70+";
        pmjay.officialUrl = "https://pmjay.gov.in";
        pmjay.summary = "National cashless health assurance scheme providing up to Rs. 5 lakh per family per year for secondary and tertiary hospitalization across empanelled hospitals.";
        pmjay.eligibilityCriteria = List.of("Families identified under SECC 2011 rural/urban deprivation & occupational criteria.", "All senior citizens aged 70 years and above are eligible irrespective of income.");
        pmjay.benefitsList = List.of("Cashless hospitalization cover up to Rs. 5,00,000 per family per year.");
        pmjay.requiredDocuments = List.of("Aadhaar Card / Identity Proof", "Ration Card or Family ID", "Age Proof (for Senior Citizen 70+ Vaya Vandana Card)");
        pmjay.applicationInstructions = List.of("Check eligibility on beneficiary.nha.gov.in.", "Complete Aadhaar eKYC to download your Ayushman Card.");
        pmjay.relatedIds = List.of("ignoaps-nsap", "pmay-urban");
        pmjay.deadlineNote = "Check eligibility anytime at pmjay.gov.in / beneficiary.nha.gov.in.";
        pmjay.url = "/schemes/ayushman-bharat-pmjay";
        pmjay.rules = rules(0, 120, 250000, false, List.of("all"), List.of("all"), List.of("all"), List.of("all"));
        list.add(pmjay);

        SchemeItem pmay = new SchemeItem();
        pmay.id = "pmay-urban";
        pmay.title = "Pradhan Mantri Awas Yojana (PMAY-U / PMAY-G)";
        pmay.category = "Housing";
        pmay.ministry = "Ministry of Housing & Urban Affairs";
        pmay.benefit = "EWS/LIG/MIG Housing Support";
        pmay.audience = "First-Time Homebuyers (No Pucca House)";
        pmay.officialUrl = "https://pmaymis.gov.in";
        pmay.summary = "Flagship Housing for All mission supporting EWS (<= Rs. 3L) and LIG (<= Rs. 6L) families to construct or acquire their first pucca home.";
        pmay.eligibilityCriteria = List.of("Beneficiary family must not own a pucca house anywhere in India.", "EWS: Annual household income up to Rs. 3,00,000; LIG: up to Rs. 6,00,000.");
        pmay.benefitsList = List.of("Financial & interest subsidy assistance for constructing or purchasing a first pucca home.");
        pmay.requiredDocuments = List.of("Valid Income Certificate", "Residence / Domicile Certificate & Aadhaar", "Affidavit & Property/Plot Record");
        pmay.applicationInstructions = List.of("Obtain Income & Residence Certificates via SmartGov Services.", "Submit housing application at pmaymis.gov.in or Municipal desk.");
        pmay.relatedIds = List.of("ayushman-bharat-pmjay", "ignoaps-nsap");
        pmay.deadlineNote = "Apply via pmaymis.gov.in or Municipal Administration desk.";
        pmay.url = "/schemes/pmay-urban";
        pmay.rules = rules(21, 70, 600000, false, List.of("salaried", "self-employed", "worker", "farmer", "all"), List.of("urban", "rural", "all"), List.of("ews", "obc", "sc", "st", "general"), List.of("all"));
        list.add(pmay);

        SchemeItem mudra = new SchemeItem();
        mudra.id = "pm-mudra-yojana";
        mudra.title = "Pradhan Mantri Mudra Yojana (PMMY)";
        mudra.category = "Skill & Business";
        mudra.ministry = "Ministry of Finance";
        mudra.benefit = "Collateral-Free Loans up to Rs. 20L";
        mudra.audience = "Micro & Small Entrepreneurs";
        mudra.officialUrl = "https://www.jansamarth.in";
        mudra.summary = "Institutional collateral-free business credit across Shishu, Kishore, Tarun, and Tarun Plus tiers up to Rs. 20 Lakh.";
        mudra.eligibilityCriteria = List.of("Indian citizen with a viable non-farm income-generating business plan.", "No existing bank/financial loan default history.");
        mudra.benefitsList = List.of("Zero collateral required across Shishu, Kishore, Tarun, and Tarun Plus tiers.");
        mudra.requiredDocuments = List.of("Identity & Residence Proof", "Business Plan / Udyam Registration", "Bank Statement (6 months)");
        mudra.applicationInstructions = List.of("Apply online via JanSamarth (jansamarth.in) or partner bank branch.");
        mudra.relatedIds = List.of("pmkvy-skill-india", "pm-kisan");
        mudra.deadlineNote = "Apply via jansamarth.in or participating banks.";
        mudra.url = "/schemes/pm-mudra-yojana";
        mudra.rules = rules(18, 65, 1200000, false, List.of("self-employed", "entrepreneur", "business", "trader"), List.of("all"), List.of("all"), List.of("all"));
        list.add(mudra);

        SchemeItem pmkvy = new SchemeItem();
        pmkvy.id = "pmkvy-skill-india";
        pmkvy.title = "Pradhan Mantri Kaushal Vikas Yojana (PMKVY)";
        pmkvy.category = "Skill & Business";
        pmkvy.ministry = "Ministry of Skill Development & Entrepreneurship";
        pmkvy.benefit = "Free Certified Training + Placement Aid";
        pmkvy.audience = "Youth & Jobseekers (Age 15–45)";
        pmkvy.officialUrl = "https://www.skillindiadigital.gov.in";
        pmkvy.summary = "Flagship skill-certification initiative offering free short-term industry training, NSDC certification via DigiLocker, and placement guidance.";
        pmkvy.eligibilityCriteria = List.of("Indian national aged between 15 and 45 years.", "Open to students, dropouts, and unemployed youth.");
        pmkvy.benefitsList = List.of("100% free industry-aligned training & NSDC certificate stored in DigiLocker.");
        pmkvy.requiredDocuments = List.of("Aadhaar Card / Identity Proof", "Latest Education Certificate", "Bank Account Details");
        pmkvy.applicationInstructions = List.of("Register on Skill India Digital Hub (skillindiadigital.gov.in).", "Enroll in an accredited nearby training batch.");
        pmkvy.relatedIds = List.of("nsp-post-matric", "pm-mudra-yojana");
        pmkvy.deadlineNote = "Enroll in monthly batches at skillindiadigital.gov.in.";
        pmkvy.url = "/schemes/pmkvy-skill-india";
        pmkvy.rules = rules(15, 45, 500000, false, List.of("student", "unemployed", "jobseeker", "graduate", "all"), List.of("all"), List.of("all"), List.of("all"));
        list.add(pmkvy);

        SchemeItem ignoaps = new SchemeItem();
        ignoaps.id = "ignoaps-nsap";
        ignoaps.title = "Indira Gandhi National Old Age Pension (IGNOAPS — NSAP)";
        ignoaps.category = "Social Welfare";
        ignoaps.ministry = "Ministry of Rural Development / Social Welfare";
        ignoaps.benefit = "Monthly DBT Pension + State Top-Up";
        ignoaps.audience = "BPL Senior Citizens (Age 60+)";
        ignoaps.officialUrl = "https://www.nsap.nic.in";
        ignoaps.summary = "Centrally sponsored social security pension under NSAP providing direct monthly financial support to elderly BPL citizens aged 60+.";
        ignoaps.eligibilityCriteria = List.of("Applicant must be 60 years of age or older.", "Must belong to a BPL household.");
        ignoaps.benefitsList = List.of("Central pension Rs. 200–500/month plus State Government top-up via DBT.");
        ignoaps.requiredDocuments = List.of("Age Proof (Birth Certificate / Passport / Voter ID)", "BPL Ration Card / Income Certificate", "Aadhaar-linked Bank Passbook");
        ignoaps.applicationInstructions = List.of("Apply directly under Pension Services in SmartGov AI.", "Upload age, BPL/income proof, and bank passbook.");
        ignoaps.relatedIds = List.of("ayushman-bharat-pmjay", "pmay-urban");
        ignoaps.deadlineNote = "Applications accepted year-round via Social Welfare / nsap.nic.in.";
        ignoaps.url = "/schemes/ignoaps-nsap";
        ignoaps.rules = rules(60, 120, 150000, false, List.of("retired", "unemployed", "senior", "all"), List.of("all"), List.of("all"), List.of("all"));
        list.add(ignoaps);

        return list;
    }
}
