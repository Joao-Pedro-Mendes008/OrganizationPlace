package com.organizationplace.config;

import com.organizationplace.websocket.E2eeChatWebSocketHandler;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.socket.config.annotation.EnableWebSocket;
import org.springframework.web.socket.config.annotation.WebSocketConfigurer;
import org.springframework.web.socket.config.annotation.WebSocketHandlerRegistry;
import org.springframework.web.socket.server.standard.ServletServerContainerFactoryBean;

import java.util.Arrays;

@Configuration
@EnableWebSocket
public class WebSocketConfig implements WebSocketConfigurer {

    private final E2eeChatWebSocketHandler chatHandler;
    private final String[] allowedOriginPatterns;

    public WebSocketConfig(
            E2eeChatWebSocketHandler chatHandler,
            @Value("${app.security.allowed-origins:*}") String originsRaw
    ) {
        this.chatHandler = chatHandler;
        this.allowedOriginPatterns = Arrays.stream(originsRaw.split(","))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .toArray(String[]::new);
    }

    @Override
    public void registerWebSocketHandlers(WebSocketHandlerRegistry registry) {
        registry.addHandler(chatHandler, "/ws/chat")
                .setAllowedOriginPatterns(allowedOriginPatterns.length == 0 ? new String[]{"*"} : allowedOriginPatterns);
    }

    @Bean
    public ServletServerContainerFactoryBean createWebSocketContainer() {
        ServletServerContainerFactoryBean container = new ServletServerContainerFactoryBean();
        // Tight 20KB buffer cap prevents memory spikes on Render 512MB RAM
        container.setMaxTextMessageBufferSize(20_480);
        container.setMaxBinaryMessageBufferSize(4_096);
        container.setMaxSessionIdleTimeout(120_000L);
        return container;
    }
}
