package com.organizationplace.controller;

import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.concurrent.TimeUnit;

@RestController
@RequestMapping("/api")
public class HealthAndCurriculumController {

    private static final List<Map<String, Object>> TRACKS_MANIFEST = List.of(
            Map.of(
                    "id", "java-backend",
                    "title", "Backend Java & Spring Security",
                    "coreTechnologies", List.of("Java 21", "Virtual Threads", "Spring Boot 3", "Spring Security 6", "JPA/Hibernate", "JWT & BCrypt"),
                    "moduleCount", 3,
                    "lessonCount", 33
            ),
            Map.of(
                    "id", "python-backend",
                    "title", "Backend Python, FastAPI & Pipelines ETL",
                    "coreTechnologies", List.of("Python 3.12", "FastAPI", "Pydantic v2", "SQLAlchemy Async", "ProcessPoolExecutor", "ETL Pipelines"),
                    "moduleCount", 3,
                    "lessonCount", 9
            ),
            Map.of(
                    "id", "js-backend",
                    "title", "Backend JavaScript/TypeScript & WebSockets",
                    "coreTechnologies", List.of("Node.js", "TypeScript", "Fastify/NestJS", "Worker Threads", "Zod & Prisma", "WebSockets E2EE"),
                    "moduleCount", 3,
                    "lessonCount", 9
            ),
            Map.of(
                    "id", "databases-mysql",
                    "title", "Bancos de Dados: MySQL Relacional & Poliglota",
                    "coreTechnologies", List.of("MySQL 8 InnoDB", "B+Tree Indexes", "EXPLAIN & ACID", "PostgreSQL RLS", "Cloud Firestore", "Redis"),
                    "moduleCount", 3,
                    "lessonCount", 9
            ),
            Map.of(
                    "id", "github-workflow",
                    "title", "Git & GitHub no Mercado de Trabalho",
                    "coreTechnologies", List.of("Git Internals", "Trunk-Based & GitHub Flow", "Conventional Commits", "CODEOWNERS", "GitHub Actions CI/CD"),
                    "moduleCount", 3,
                    "lessonCount", 9
            )
    );

    @GetMapping("/health")
    public Map<String, Object> health() {
        Runtime rt = Runtime.getRuntime();
        long usedMb = (rt.totalMemory() - rt.freeMemory()) / (1024 * 1024);
        return Map.of(
                "status", "UP",
                "service", "organizationplace-backend",
                "usedMemoryMb", usedMb,
                "timestamp", Instant.now().toString()
        );
    }

    @GetMapping("/tracks")
    public ResponseEntity<List<Map<String, Object>>> listTracks() {
        return ResponseEntity.ok()
                .cacheControl(CacheControl.maxAge(1, TimeUnit.HOURS).cachePublic())
                .body(TRACKS_MANIFEST);
    }
}
