package com.example.cinephilic.health;

import com.example.cinephilic.common.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import javax.sql.DataSource;
import java.sql.Connection;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/health")
@RequiredArgsConstructor
public class HealthController {

    private final DataSource dataSource;

    @GetMapping
    public ResponseEntity<ApiResponse<Map<String, String>>> health() {
        String dbStatus = "DOWN";
        try (Connection conn = dataSource.getConnection()) {
            if (conn.isValid(2)) dbStatus = "UP";
        } catch (Exception ignored) {}

        return ResponseEntity.ok(ApiResponse.ok("Cinephilic API is running", Map.of(
                "service", "cinephilic-server",
                "status", "UP",
                "database", dbStatus
        )));
    }
}
