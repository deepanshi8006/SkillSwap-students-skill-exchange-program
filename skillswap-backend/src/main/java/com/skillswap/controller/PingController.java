package com.skillswap.controller;

import java.sql.Connection;
import java.sql.SQLException;
import java.util.Map;

import javax.sql.DataSource;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * A tiny health check. GET http://localhost:8081/api/ping answers with JSON
 * and tells us whether the API can reach MySQL.
 */
@RestController
@RequestMapping("/api")
public class PingController {

    private final DataSource dataSource;

    // Spring "injects" the database connection pool here automatically
    public PingController(DataSource dataSource) {
        this.dataSource = dataSource;
    }

    @GetMapping("/ping")
    public Map<String, String> ping() {
        boolean databaseUp;
        try (Connection connection = dataSource.getConnection()) {
            databaseUp = connection.isValid(2); // wait at most 2 seconds
        } catch (SQLException e) {
            databaseUp = false;
        }
        return Map.of(
                "status", "ok",
                "app", "SkillSwap API",
                "database", databaseUp ? "connected" : "unreachable");
    }
}
