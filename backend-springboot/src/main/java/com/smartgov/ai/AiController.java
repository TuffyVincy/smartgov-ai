package com.smartgov.ai;

import com.smartgov.ai.AiAssistantService.AssistantResult;
import com.smartgov.dto.ApiResponse;
import com.smartgov.store.SmartGovDataStore;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.*;

@RestController
@RequestMapping("/api/v1/ai")
public class AiController {
    private static final List<String> SUGGESTED_QUESTIONS = List.of(
            "What documents are needed for an Income Certificate?",
            "Which scholarship schemes can college students apply for?",
            "How do I track my application or re-upload a rejected document?",
            "What are the fee and SLA for a Birth Certificate?"
    );

    private final SmartGovDataStore store;
    private final AiAssistantService aiService;

    public AiController(SmartGovDataStore store, AiAssistantService aiService) {
        this.store = store;
        this.aiService = aiService;
    }

    public record ChatRequest(
            String sessionId,
            @NotBlank @Size(min = 2, max = 800, message = "Message must be between 2 and 800 characters") String message
    ) {}

    @PostMapping("/chat")
    public ApiResponse<Map<String, Object>> postChatMessage(@Valid @RequestBody ChatRequest req) {
        String message = req.message().trim();
        String sessionId = (req.sessionId() != null && !req.sessionId().isBlank())
                ? req.sessionId().trim()
                : "sess-" + System.currentTimeMillis() + "-" + (100 + new Random().nextInt(899));

        List<Map<String, Object>> history = new ArrayList<>(
                store.chatHistories.getOrDefault(sessionId, List.of())
        );

        AssistantResult result = aiService.generateAssistantReply(message, history);
        String now = Instant.now().toString();

        Map<String, Object> userTurn = new LinkedHashMap<>();
        userTurn.put("id", "msg-" + System.currentTimeMillis() + "-u");
        userTurn.put("sender", "user");
        userTurn.put("text", message);
        userTurn.put("timestamp", now);

        Map<String, Object> botTurn = new LinkedHashMap<>();
        botTurn.put("id", "msg-" + System.currentTimeMillis() + "-a");
        botTurn.put("sender", "assistant");
        botTurn.put("text", result.reply());
        botTurn.put("citations", result.citations());
        botTurn.put("timestamp", now);

        history.add(userTurn);
        history.add(botTurn);

        List<Map<String, Object>> capped = history.size() > 30
                ? new ArrayList<>(history.subList(history.size() - 30, history.size()))
                : history;
        store.chatHistories.put(sessionId, capped);

        Map<String, Object> data = new LinkedHashMap<>();
        data.put("sessionId", sessionId);
        data.put("reply", result.reply());
        data.put("citations", result.citations());
        data.put("providerMode", result.providerMode());
        data.put("suggestedQuestions", SUGGESTED_QUESTIONS);
        data.put("history", capped);

        return ApiResponse.ok(data);
    }

    @GetMapping("/history/{sessionId}")
    public ApiResponse<Map<String, Object>> getChatHistory(@PathVariable String sessionId) {
        List<Map<String, Object>> history = store.chatHistories.getOrDefault(sessionId, List.of());
        Map<String, Object> data = new LinkedHashMap<>();
        data.put("sessionId", sessionId);
        data.put("history", history);
        data.put("suggestedQuestions", SUGGESTED_QUESTIONS);
        return ApiResponse.ok(data);
    }

    @DeleteMapping("/history/{sessionId}")
    public ApiResponse<Void> clearChatHistory(@PathVariable String sessionId) {
        store.chatHistories.remove(sessionId);
        return ApiResponse.message("Conversation history cleared.");
    }
}
