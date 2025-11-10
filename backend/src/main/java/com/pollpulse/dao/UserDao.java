package com.pollpulse.dao;

import com.pollpulse.model.User;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public class UserDao {
    private final JdbcTemplate jdbcTemplate;

    public UserDao(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public Long insertUser(String username, String email, String passwordHash) {
        String sql = "INSERT INTO users(username, email, password_hash) VALUES (?, ?, ?) RETURNING id";
        return jdbcTemplate.queryForObject(sql, Long.class, username, email, passwordHash);
    }

    public User findByUsername(String username) {
        String sql = "SELECT id, username, email, password_hash, created_at FROM users WHERE username = ?";
        List<User> list = jdbcTemplate.query(sql, (rs, rowNum) -> {
            User u = new User();
            u.setId(rs.getLong("id"));
            u.setUsername(rs.getString("username"));
            u.setEmail(rs.getString("email"));
            u.setPasswordHash(rs.getString("password_hash"));
            u.setCreatedAt(rs.getObject("created_at", java.time.OffsetDateTime.class));
            return u;
        }, username);
        return list.isEmpty() ? null : list.get(0);
    }

    public User findByEmail(String email) {
        String sql = "SELECT id, username, email, password_hash, created_at FROM users WHERE email = ?";
        List<User> list = jdbcTemplate.query(sql, (rs, rowNum) -> {
            User u = new User();
            u.setId(rs.getLong("id"));
            u.setUsername(rs.getString("username"));
            u.setEmail(rs.getString("email"));
            u.setPasswordHash(rs.getString("password_hash"));
            u.setCreatedAt(rs.getObject("created_at", java.time.OffsetDateTime.class));
            return u;
        }, email);
        return list.isEmpty() ? null : list.get(0);
    }

    public User findById(Long id) {
        String sql = "SELECT id, username, email, password_hash, created_at FROM users WHERE id = ?";
        List<User> list = jdbcTemplate.query(sql, (rs, rowNum) -> {
            User u = new User();
            u.setId(rs.getLong("id"));
            u.setUsername(rs.getString("username"));
            u.setEmail(rs.getString("email"));
            u.setPasswordHash(rs.getString("password_hash"));
            u.setCreatedAt(rs.getObject("created_at", java.time.OffsetDateTime.class));
            return u;
        }, id);
        return list.isEmpty() ? null : list.get(0);
    }
}
