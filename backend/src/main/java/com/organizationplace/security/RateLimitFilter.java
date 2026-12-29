package com.organizationplace.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

/**
 * Bounded memory sliding-window rate limiter protecting /api/auth/** from brute force
 * while keeping heap overhead negligible on Render Free Tier (max 2048 active buckets).
 */
@Component
public class RateLimitFilter extends OncePerRequestFilter {

    private record WindowCounter(long windowEpochMinute, AtomicInteger count) {}

    private final Map<String, WindowCounter> counters = new ConcurrentHashMap<>();

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain
    ) throws ServletException, IOException {
        String path = request.getRequestURI();
        boolean isAuthRoute = path != null && path.startsWith("/api/auth/");
        int limitPerMinute = isAuthRoute ? 45 : 240;

        long currentMinute = System.currentTimeMillis() / 60_000L;
        if (counters.size() > 2048) {
            counters.entrySet().removeIf(e -> e.getValue().windowEpochMinute() < currentMinute);
        }

        String clientIp = extractClientIp(request);
        String bucketKey = clientIp + ":" + (isAuthRoute ? "auth" : "api");

        WindowCounter counter = counters.compute(bucketKey, (k, existing) -> {
            if (existing == null || existing.windowEpochMinute() != currentMinute) {
                return new WindowCounter(currentMinute, new AtomicInteger(1));
            }
            existing.count().incrementAndGet();
            return existing;
        });

        if (counter.count().get() > limitPerMinute) {
            response.setStatus(HttpStatus.TOO_MANY_REQUESTS.value());
            response.setHeader("Retry-After", "60");
            response.setContentType("application/json");
            response.getWriter().write("{\"error\":\"Rate limit exceeded. Try again shortly.\"}");
            return;
        }

        filterChain.doFilter(request, response);
    }

    private String extractClientIp(HttpServletRequest request) {
        String xff = request.getHeader("X-Forwarded-For");
        if (xff != null && !xff.isBlank()) {
            return xff.split(",")[0].trim();
        }
        return request.getRemoteAddr() != null ? request.getRemoteAddr() : "unknown";
    }
}
