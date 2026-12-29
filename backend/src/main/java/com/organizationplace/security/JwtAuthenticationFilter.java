package com.organizationplace.security;

import com.organizationplace.model.UserAccount;
import com.organizationplace.repository.DataStore;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;
import java.util.Optional;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtService jwtService;
    private final DataStore dataStore;

    public JwtAuthenticationFilter(JwtService jwtService, DataStore dataStore) {
        this.jwtService = jwtService;
        this.dataStore = dataStore;
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain
    ) throws ServletException, IOException {
        String authHeader = request.getHeader("Authorization");
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            String rawToken = authHeader.substring(7).trim();
            try {
                JwtService.ParsedToken parsed = jwtService.parseToken(rawToken);
                Optional<UserAccount> userOpt = dataStore.findUserById(parsed.userId());
                if (userOpt.isPresent() && userOpt.get().getTokenVersion() == parsed.tokenVersion()) {
                    if ("full".equals(parsed.scope())) {
                        var auth = new UsernamePasswordAuthenticationToken(
                                parsed.userId(),
                                null,
                                List.of(new SimpleGrantedAuthority("ROLE_USER"))
                        );
                        SecurityContextHolder.getContext().setAuthentication(auth);
                    } else if ("2fa_pending".equals(parsed.scope())) {
                        var preAuth = new UsernamePasswordAuthenticationToken(
                                parsed.userId(),
                                null,
                                List.of(new SimpleGrantedAuthority("ROLE_PRE_AUTH_2FA"))
                        );
                        SecurityContextHolder.getContext().setAuthentication(preAuth);
                    }
                }
            } catch (Exception ignored) {
                SecurityContextHolder.clearContext();
            }
        }
        filterChain.doFilter(request, response);
    }
}
