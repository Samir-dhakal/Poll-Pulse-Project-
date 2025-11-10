package com.pollpulse.service;

import com.pollpulse.controller.dto.AuthResponse;
import com.pollpulse.controller.dto.LoginRequest;
import com.pollpulse.controller.dto.RegisterRequest;
import com.pollpulse.dao.UserDao;
import com.pollpulse.model.User;
import com.pollpulse.util.JwtUtil;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {
    private final UserDao userDao;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final ObjectMapper objectMapper = new ObjectMapper();

    public AuthService(UserDao userDao, PasswordEncoder passwordEncoder, JwtUtil jwtUtil) {
        this.userDao = userDao;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        // Check if username or email already exists
        if (userDao.findByUsername(request.getUsername()) != null) {
            throw new IllegalArgumentException("Username already exists");
        }
        if (userDao.findByEmail(request.getEmail()) != null) {
            throw new IllegalArgumentException("Email already exists");
        }

        String passwordHash = passwordEncoder.encode(request.getPassword());
        Long userId = userDao.insertUser(request.getUsername(), request.getEmail(), passwordHash);
        
        String token = jwtUtil.generateToken(userId, request.getUsername());
        return new AuthResponse(token, request.getUsername(), userId);
    }

    public AuthResponse login(LoginRequest request) {
        User user = userDao.findByUsername(request.getUsername());
        if (user == null || !passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            throw new IllegalArgumentException("Invalid username or password");
        }

        String token = jwtUtil.generateToken(user.getId(), user.getUsername());
        return new AuthResponse(token, user.getUsername(), user.getId());
    }

    // Google Sign-In using ID token verification via Google tokeninfo endpoint
    @Transactional
    public AuthResponse googleLogin(String idToken) {
        try {
            String url = "https://oauth2.googleapis.com/tokeninfo?id_token=" + idToken;
            java.net.http.HttpClient client = java.net.http.HttpClient.newHttpClient();
            java.net.http.HttpRequest request = java.net.http.HttpRequest.newBuilder(java.net.URI.create(url)).GET().build();
            java.net.http.HttpResponse<String> response = client.send(request, java.net.http.HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() != 200) {
                throw new IllegalArgumentException("Invalid Google token");
            }
            JsonNode json = objectMapper.readTree(response.body());
            String email = json.path("email").asText(null);
            String name = json.path("name").asText(null);
            String sub = json.path("sub").asText(null);
            if (email == null || sub == null) {
                throw new IllegalArgumentException("Invalid Google token payload");
            }

            User existing = userDao.findByEmail(email);
            Long userId;
            String username;
            if (existing == null) {
                // Create a username from Google name or sub
                username = (name != null && !name.isBlank()) ? name.replaceAll("\\s+", "_").toLowerCase() : ("google_" + sub.substring(0, 8));
                // Ensure unique username
                String base = username;
                int counter = 1;
                while (userDao.findByUsername(username) != null) {
                    username = base + counter++;
                }
                // No password for Google users; store a random hash placeholder
                String placeholder = passwordEncoder.encode(sub);
                userId = userDao.insertUser(username, email, placeholder);
            } else {
                userId = existing.getId();
                username = existing.getUsername();
            }
            String jwt = jwtUtil.generateToken(userId, username);
            return new AuthResponse(jwt, username, userId);
        } catch (Exception e) {
            throw new IllegalArgumentException("Google login failed");
        }
    }
}

