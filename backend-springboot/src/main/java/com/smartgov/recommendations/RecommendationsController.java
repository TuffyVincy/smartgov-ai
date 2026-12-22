package com.smartgov.recommendations;

import com.smartgov.dto.ApiResponse;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/recommendations")
public class RecommendationsController {
    private final SchemeRecommendationService recommendationService;

    public RecommendationsController(SchemeRecommendationService recommendationService) {
        this.recommendationService = recommendationService;
    }

    @PostMapping("/schemes")
    public ApiResponse<Map<String, Object>> recommend(@RequestBody(required = false) Map<String, Object> body) {
        return ApiResponse.ok(recommendationService.recommendSchemes(body));
    }
}
