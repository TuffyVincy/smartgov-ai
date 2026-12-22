package com.smartgov.search;

import com.smartgov.dto.ApiResponse;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/search")
public class SearchController {
    private final SmartSearchService searchService;

    public SearchController(SmartSearchService searchService) {
        this.searchService = searchService;
    }

    @GetMapping("/services")
    public ApiResponse<Map<String, Object>> searchServices(
            @RequestParam(defaultValue = "") String q,
            @RequestParam(defaultValue = "All") String category
    ) {
        return ApiResponse.ok(searchService.search(q, category));
    }

    @GetMapping("/suggestions")
    public ApiResponse<Map<String, Object>> suggestions(@RequestParam(defaultValue = "") String q) {
        return ApiResponse.ok(Map.of("suggestions", searchService.suggestions(q)));
    }
}
