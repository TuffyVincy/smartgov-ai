package com.smartgov.ai;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.smartgov.config.AppProperties;
import com.smartgov.store.PortalModels.SchemeItem;
import com.smartgov.store.PortalModels.ServiceItem;
import com.smartgov.store.SmartGovDataStore;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.*;

@Service
public class AiAssistantService {
    private static final Set<String> STOP_WORDS = Set.of(
            "what", "are", "the", "for", "needed", "need", "how", "can", "is", "in",
            "to", "of", "my", "do", "an", "and", "or", "which", "about", "apply"
    );

    private static final List<String> WORKFLOW_STATUSES = List.of(
            "Submitted",
            "Under Verification",
            "Under Review",
            "Additional Information Required",
            "Approved",
            "Rejected"
    );

    private static final String UPLOAD_RULES =
            "Citizens can upload PDF, JPG, JPEG, or PNG files up to 5 MB per document.";
    private static final String REUPLOAD_RULE =
            "If an officer sets status to 'Additional Information Required', use Re-upload Document on the Application Details page.";

    private final SmartGovDataStore store;
    private final AppProperties appProperties;
    private final ObjectMapper objectMapper;
    private final HttpClient httpClient;

    public AiAssistantService(
            SmartGovDataStore store,
            AppProperties appProperties,
            ObjectMapper objectMapper
    ) {
        this.store = store;
        this.appProperties = appProperties;
        this.objectMapper = objectMapper;
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(5))
                .build();
    }

    public record KnowledgeContext(
            List<ServiceItem> matchedServices,
            List<SchemeItem> matchedSchemes
    ) {}

    public record AssistantResult(
            String reply,
            List<Map<String, String>> citations,
            String providerMode
    ) {}

    private int scoreEntry(String title, String bodyText, String rawQuery, List<String> tokens) {
        String lowerQuery = rawQuery.toLowerCase();
        String lowerTitle = title == null ? "" : title.toLowerCase();
        String lowerBody = bodyText == null ? "" : bodyText.toLowerCase();

        int score = 0;
        if (!lowerTitle.isEmpty() && lowerQuery.contains(lowerTitle)) {
            score += 12;
        }
        for (String token : tokens) {
            if (lowerTitle.contains(token)) {
                score += 3;
            } else if (lowerBody.contains(token)) {
                score += 1;
            }
        }
        return score;
    }

    public KnowledgeContext retrieveKnowledgeContext(String query) {
        String rawQuery = query == null ? "" : query;
        List<String> tokens = Arrays.stream(rawQuery.toLowerCase().split("[^a-z0-9]+"))
                .filter(t -> t.length() >= 2 && !STOP_WORDS.contains(t))
                .toList();

        List<ServiceItem> matchedServices = store.services.stream()
                .filter(s -> s.isActive)
                .map(s -> {
                    String docs = s.requiredDocuments != null ? String.join(" ", s.requiredDocuments) : "";
                    String elig = s.eligibility != null ? String.join(" ", s.eligibility) : "";
                    String body = s.category + " " + s.department + " " + docs + " " + elig + " " + s.shortDescription;
                    return Map.entry(s, scoreEntry(s.title, body, rawQuery, tokens));
                })
                .filter(e -> e.getValue() > 0)
                .sorted((a, b) -> Integer.compare(b.getValue(), a.getValue()))
                .limit(3)
                .map(Map.Entry::getKey)
                .toList();

        List<SchemeItem> matchedSchemes = store.schemes.stream()
                .filter(s -> s.isActive)
                .map(s -> {
                    String body = s.category + " " + s.ministry + " " + s.summary + " " + s.benefit;
                    return Map.entry(s, scoreEntry(s.title, body, rawQuery, tokens));
                })
                .filter(e -> e.getValue() > 0)
                .sorted((a, b) -> Integer.compare(b.getValue(), a.getValue()))
                .limit(3)
                .map(Map.Entry::getKey)
                .toList();

        return new KnowledgeContext(matchedServices, matchedSchemes);
    }

    private String buildGroundedSystemPrompt(KnowledgeContext context) {
        try {
            Map<String, Object> workflowKb = Map.of(
                    "statuses", WORKFLOW_STATUSES,
                    "uploadRules", UPLOAD_RULES,
                    "reuploadRule", REUPLOAD_RULE
            );
            return String.join("\n",
                    "You are SmartGov AI Assistant, an official citizen helpdesk guide.",
                    "STRICT GROUNDING RULES:",
                    "1. Answer ONLY using the verified portal records provided below.",
                    "2. NEVER invent fees, processing SLAs, eligibility rules, deadlines, or scheme names not present in the context.",
                    "3. If the user asks about something missing from the verified context, say clearly that official details are not available in the portal catalog and advise checking with the relevant department.",
                    "4. Never guarantee scheme approval; remind users that final eligibility requires document verification.",
                    "",
                    "VERIFIED SERVICES:",
                    objectMapper.writerWithDefaultPrettyPrinter().writeValueAsString(context.matchedServices()),
                    "",
                    "VERIFIED SCHEMES:",
                    objectMapper.writerWithDefaultPrettyPrinter().writeValueAsString(context.matchedSchemes()),
                    "",
                    "APPLICATION & UPLOAD RULES:",
                    objectMapper.writerWithDefaultPrettyPrinter().writeValueAsString(workflowKb)
            );
        } catch (Exception ex) {
            return "You are SmartGov AI Assistant, an official citizen helpdesk guide. Answer only from verified portal data.";
        }
    }

    private AssistantResult buildGroundedFallbackReply(String message, KnowledgeContext context) {
        String q = message.toLowerCase();
        List<String> lines = new ArrayList<>();
        List<Map<String, String>> citations = new ArrayList<>();

        if (q.contains("track") || q.contains("status") || q.contains("clarification")
                || q.contains("re-upload") || q.contains("reupload") || q.contains("upload")) {
            lines.add("Application & Document Guidance: " + UPLOAD_RULES
                    + " Track progress across statuses: " + String.join(" -> ", WORKFLOW_STATUSES) + ".");
            if (q.contains("clarification") || q.contains("re-upload") || q.contains("reupload")) {
                lines.add(REUPLOAD_RULE);
            }
        }

        if (!context.matchedServices().isEmpty()) {
            ServiceItem primary = context.matchedServices().get(0);
            String docs = primary.requiredDocuments != null ? String.join(", ", primary.requiredDocuments) : "Identity Proof";
            String steps = primary.instructions != null ? String.join(" ", primary.instructions) : "";
            lines.add(primary.title + " (" + primary.department + "): SLA is " + primary.sla
                    + ", prescribed fee is " + primary.fee + ". Required documents: " + docs
                    + (steps.isBlank() ? "" : ". Steps: " + steps));
            for (ServiceItem srv : context.matchedServices()) {
                citations.add(Map.of("type", "service", "title", srv.title, "url", srv.url));
            }
        }

        if (!context.matchedSchemes().isEmpty()) {
            SchemeItem top = context.matchedSchemes().get(0);
            String docs = top.requiredDocuments != null ? String.join(", ", top.requiredDocuments) : "Identity Proof";
            lines.add(top.title + " (" + top.ministry + "): " + top.benefit + ". " + top.summary
                    + " Required documents: " + docs + ". (" + top.deadlineNote + ")");
            for (SchemeItem sch : context.matchedSchemes()) {
                citations.add(Map.of("type", "scheme", "title", sch.title, "url", sch.url));
            }
        }

        if (lines.isEmpty()) {
            lines.add("I can help you with verified SmartGov AI services (such as Birth, Income, Residence, Community Certificates, Pension, Scholarship, Property Tax, Driving Licence), welfare schemes, required documents, and application tracking. Please ask about a specific service, document, or scheme—I only provide verified portal information and will not invent rules or fees.");
        }

        return new AssistantResult(String.join("\n\n", lines), citations, "verified-kb-grounded");
    }

    public AssistantResult generateAssistantReply(String message, List<Map<String, Object>> history) {
        KnowledgeContext context = retrieveKnowledgeContext(message);

        List<Map<String, String>> citations = new ArrayList<>();
        for (ServiceItem s : context.matchedServices()) {
            citations.add(Map.of("type", "service", "title", s.title, "url", s.url));
        }
        for (SchemeItem s : context.matchedSchemes()) {
            citations.add(Map.of("type", "scheme", "title", s.title, "url", s.url));
        }

        String apiKey = appProperties.getAi().getApiKey();
        if (apiKey != null && !apiKey.isBlank()) {
            try {
                String systemPrompt = buildGroundedSystemPrompt(context);
                int start = Math.max(0, history.size() - 6);
                StringBuilder conv = new StringBuilder();
                for (int i = start; i < history.size(); i++) {
                    Map<String, Object> turn = history.get(i);
                    String roleLabel = "user".equals(turn.get("sender")) ? "Citizen" : "Assistant";
                    conv.append(roleLabel).append(": ").append(turn.get("text")).append("\n");
                }
                String userText = conv.isEmpty() ? message : conv + "Citizen: " + message;

                String model = appProperties.getAi().getModel();
                String endpoint = "https://generativelanguage.googleapis.com/v1beta/models/"
                        + URLEncoder.encode(model, StandardCharsets.UTF_8)
                        + ":generateContent?key="
                        + URLEncoder.encode(apiKey.trim(), StandardCharsets.UTF_8);

                Map<String, Object> payload = Map.of(
                        "systemInstruction", Map.of("parts", List.of(Map.of("text", systemPrompt))),
                        "contents", List.of(Map.of(
                                "role", "user",
                                "parts", List.of(Map.of("text", userText))
                        )),
                        "generationConfig", Map.of("temperature", 0.2, "maxOutputTokens", 450)
                );

                HttpRequest req = HttpRequest.newBuilder()
                        .uri(URI.create(endpoint))
                        .timeout(Duration.ofSeconds(7))
                        .header("Content-Type", "application/json")
                        .POST(HttpRequest.BodyPublishers.ofString(objectMapper.writeValueAsString(payload)))
                        .build();

                HttpResponse<String> resp = httpClient.send(req, HttpResponse.BodyHandlers.ofString());
                if (resp.statusCode() >= 200 && resp.statusCode() < 300) {
                    JsonNode root = objectMapper.readTree(resp.body());
                    String aiText = root.path("candidates").path(0)
                            .path("content").path("parts").path(0)
                            .path("text").asText("").trim();
                    if (!aiText.isEmpty()) {
                        return new AssistantResult(aiText, citations, "gemini-grounded-api");
                    }
                }
            } catch (Exception ignored) {
                // Fall back gracefully to verified deterministic responder
            }
        }

        return buildGroundedFallbackReply(message, context);
    }
}
