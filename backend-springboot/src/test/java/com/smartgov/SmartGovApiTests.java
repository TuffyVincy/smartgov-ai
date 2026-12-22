package com.smartgov;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.util.List;
import java.util.Map;

import static org.hamcrest.Matchers.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest(properties = "smartgov.ai.api-key=")
@AutoConfigureMockMvc
class SmartGovApiTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    private String loginAndGetToken(String email, String password) throws Exception {
        String body = objectMapper.writeValueAsString(Map.of("email", email, "password", password));
        MvcResult res = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.token").isNotEmpty())
                .andReturn();

        JsonNode root = objectMapper.readTree(res.getResponse().getContentAsString());
        return root.path("data").path("token").asText();
    }

    @Test
    void healthEndpointReturnsOk() throws Exception {
        mockMvc.perform(get("/api/v1/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.status").value("ok"))
                .andExpect(jsonPath("$.service").value("smartgov-ai-springboot"));
    }

    @Test
    void registerEnforcesCitizenRoleAndOmitsPasswordHash() throws Exception {
        String uniqueEmail = "citizen." + System.nanoTime() + "@smartgov.test";
        String body = objectMapper.writeValueAsString(Map.of(
                "fullName", "Priya Ramesh",
                "email", uniqueEmail,
                "phone", "9876501234",
                "password", "SecurePass123",
                "role", "admin"
        ));

        MvcResult res = mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.user.role").value("citizen"))
                .andExpect(jsonPath("$.data.token").isNotEmpty())
                .andReturn();

        String raw = res.getResponse().getContentAsString();
        assertFalse(raw.contains("passwordHash"), "Response must never expose passwordHash");
    }

    @Test
    void loginRejectsInvalidPasswordWith401() throws Exception {
        String body = objectMapper.writeValueAsString(Map.of(
                "email", "citizen@smartgov.demo",
                "password", "WrongPass999"
        ));

        mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.success").value(false));
    }

    @Test
    void rbacBlocksCitizenFromAdminUsersList() throws Exception {
        String citizenToken = loginAndGetToken("citizen@smartgov.demo", "Citizen@123");
        String adminToken = loginAndGetToken("admin@smartgov.demo", "Admin@123");

        mockMvc.perform(get("/api/v1/users")
                        .header("Authorization", "Bearer " + citizenToken))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/v1/users")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.users", hasSize(greaterThanOrEqualTo(3))));
    }

    @Test
    void notificationIdorBlockedForOtherUsers() throws Exception {
        String citizenToken = loginAndGetToken("citizen@smartgov.demo", "Citizen@123");

        // Fetch seeded citizen notification ID
        MvcResult listRes = mockMvc.perform(get("/api/v1/notifications")
                        .header("Authorization", "Bearer " + citizenToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.notifications", hasSize(greaterThanOrEqualTo(1))))
                .andReturn();

        JsonNode listRoot = objectMapper.readTree(listRes.getResponse().getContentAsString());
        String citizenNotificationId = listRoot.path("data").path("notifications").get(0).path("id").asText();

        String officerToken = loginAndGetToken("officer@smartgov.demo", "Officer@123");
        mockMvc.perform(patch("/api/v1/notifications/" + citizenNotificationId + "/read")
                        .header("Authorization", "Bearer " + officerToken))
                .andExpect(status().isForbidden());
    }

    @Test
    void publicCatalogReturnsExpectedCounts() throws Exception {
        mockMvc.perform(get("/api/v1/services"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.services", hasSize(12)));

        mockMvc.perform(get("/api/v1/schemes"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.schemes", hasSize(7)));

        mockMvc.perform(get("/api/v1/announcements"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.announcements", hasSize(greaterThanOrEqualTo(3))));
    }

    @Test
    void smartSearchMatchesNaturalLanguageResidenceQuery() throws Exception {
        mockMvc.perform(get("/api/v1/search/services")
                        .param("q", "I need proof of my residence."))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.results[0].id").value("residence-certificate"));
    }

    @Test
    void recommendationsEvaluateStudentAndSparseProfiles() throws Exception {
        String studentPayload = objectMapper.writeValueAsString(Map.of(
                "age", 20,
                "annualIncome", 180000,
                "occupation", "Student",
                "isStudent", true,
                "location", "Urban"
        ));

        MvcResult studentRes = mockMvc.perform(post("/api/v1/recommendations/schemes")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(studentPayload))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.disclaimer", containsString("not a guarantee")))
                .andExpect(jsonPath("$.data.recommendations[0].schemeId").value("nsp-post-matric"))
                .andReturn();

        JsonNode studentRoot = objectMapper.readTree(studentRes.getResponse().getContentAsString());
        assertEquals(100, studentRoot.path("data").path("recommendations").get(0).path("matchScore").asInt());

        String sparsePayload = objectMapper.writeValueAsString(Map.of("age", 65));
        MvcResult sparseRes = mockMvc.perform(post("/api/v1/recommendations/schemes")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(sparsePayload))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.recommendations", not(empty())))
                .andReturn();

        JsonNode sparseRoot = objectMapper.readTree(sparseRes.getResponse().getContentAsString());
        JsonNode firstSparse = sparseRoot.path("data").path("recommendations").get(0);
        assertTrue(firstSparse.path("missingAttributes").size() > 0, "Sparse profile should report missingAttributes");
    }

    @Test
    void aiAssistantChatAndHistoryLifecycleWorks() throws Exception {
        String chatBody = objectMapper.writeValueAsString(Map.of(
                "message", "What documents are needed for an Income Certificate?"
        ));

        MvcResult chatRes = mockMvc.perform(post("/api/v1/ai/chat")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(chatBody))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.providerMode").value("verified-kb-grounded"))
                .andExpect(jsonPath("$.data.reply", containsString("Income Certificate")))
                .andExpect(jsonPath("$.data.citations", not(empty())))
                .andReturn();

        String sessionId = objectMapper.readTree(chatRes.getResponse().getContentAsString())
                .path("data").path("sessionId").asText();

        mockMvc.perform(get("/api/v1/ai/history/" + sessionId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.history", hasSize(2)));

        mockMvc.perform(delete("/api/v1/ai/history/" + sessionId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }

    @Test
    void citizenApplicationOfficerWorkflowAndDoubleBookingProtection() throws Exception {
        String citizenToken = loginAndGetToken("citizen@smartgov.demo", "Citizen@123");
        String officerToken = loginAndGetToken("officer@smartgov.demo", "Officer@123");

        String createAppBody = objectMapper.writeValueAsString(Map.of(
                "serviceId", "income-certificate",
                "formData", Map.of("annualIncome", 180000, "purpose", "Scholarship"),
                "documents", List.of(Map.of("type", "Identity Proof", "fileName", "aadhaar.pdf", "size", "180 KB"))
        ));

        MvcResult createRes = mockMvc.perform(post("/api/v1/applications")
                        .header("Authorization", "Bearer " + citizenToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(createAppBody))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.application.status").value("Submitted"))
                .andReturn();

        String appId = objectMapper.readTree(createRes.getResponse().getContentAsString())
                .path("data").path("application").path("id").asText();

        // Officer updates status within matching Revenue Department
        String updateBody = objectMapper.writeValueAsString(Map.of(
                "status", "Under Verification",
                "remarks", "Documents queued for Tehsil verification."
        ));

        mockMvc.perform(patch("/api/v1/applications/" + appId + "/status")
                        .header("Authorization", "Bearer " + officerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(updateBody))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.application.status").value("Under Verification"));

        // Appointment booking & double-booking check (409)
        String date = "2026-12-28";
        String slot = "10:00 AM - 10:30 AM";
        String aptBody = objectMapper.writeValueAsString(Map.of(
                "officeId", "OFF-REV-01",
                "officeName", "Central Revenue Tehsil Office",
                "department", "Revenue Department",
                "date", date,
                "timeSlot", slot,
                "purpose", "Income Certificate Verification",
                "applicationId", appId
        ));

        mockMvc.perform(post("/api/v1/appointments")
                        .header("Authorization", "Bearer " + citizenToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(aptBody))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.appointment.status").value("Booked"));

        mockMvc.perform(post("/api/v1/appointments")
                        .header("Authorization", "Bearer " + citizenToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(aptBody))
                .andExpect(status().isConflict());
    }
}
