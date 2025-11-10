package com.pollpulse.dao;

import com.pollpulse.model.Poll;
import com.pollpulse.model.PollOption;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public class PollDao {
    private final JdbcTemplate jdbcTemplate;

    public PollDao(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public Long insertPoll(String question, Long userId) {
        String sql = "INSERT INTO polls(question, user_id) VALUES (?, ?) RETURNING id";
        return jdbcTemplate.queryForObject(sql, Long.class, question, userId);
    }

    public void insertOptions(Long pollId, List<String> options) {
        String sql = "INSERT INTO poll_options(poll_id, option_text) VALUES (?, ?)";
        jdbcTemplate.batchUpdate(sql, options, options.size(), (ps, option) -> {
            ps.setLong(1, pollId);
            ps.setString(2, option);
        });
    }

    public List<Poll> findAllPolls() {
        String sql = "SELECT id, question, is_closed, created_at, user_id FROM polls ORDER BY created_at DESC";
        return jdbcTemplate.query(sql, (rs, rowNum) -> {
            Poll p = new Poll();
            p.setId(rs.getLong("id"));
            p.setQuestion(rs.getString("question"));
            p.setClosed(rs.getBoolean("is_closed"));
            p.setCreatedAt(rs.getObject("created_at", java.time.OffsetDateTime.class));
            Long userId = rs.getObject("user_id", Long.class);
            p.setUserId(userId);
            return p;
        });
    }

    public List<PollOption> findOptionsByPollId(Long pollId) {
        String sql = "SELECT id, poll_id, option_text, votes FROM poll_options WHERE poll_id = ? ORDER BY id";
        return jdbcTemplate.query(sql, (rs, rowNum) -> {
            PollOption o = new PollOption();
            o.setId(rs.getLong("id"));
            o.setPollId(rs.getLong("poll_id"));
            o.setOptionText(rs.getString("option_text"));
            o.setVotes(rs.getInt("votes"));
            return o;
        }, pollId);
    }

    public Poll findPollById(Long pollId) {
        String sql = "SELECT id, question, is_closed, created_at, user_id FROM polls WHERE id = ?";
        List<Poll> list = jdbcTemplate.query(sql, (rs, rowNum) -> {
            Poll p = new Poll();
            p.setId(rs.getLong("id"));
            p.setQuestion(rs.getString("question"));
            p.setClosed(rs.getBoolean("is_closed"));
            p.setCreatedAt(rs.getObject("created_at", java.time.OffsetDateTime.class));
            Long userId = rs.getObject("user_id", Long.class);
            p.setUserId(userId);
            return p;
        }, pollId);
        return list.isEmpty() ? null : list.get(0);
    }

    public int vote(Long optionId) {
        String sql = "UPDATE poll_options SET votes = votes + 1 WHERE id = ?";
        return jdbcTemplate.update(sql, optionId);
    }

    public int closePoll(Long pollId) {
        String sql = "UPDATE polls SET is_closed = TRUE WHERE id = ?";
        return jdbcTemplate.update(sql, pollId);
    }

    // VOTE TRACKING

    public Long findPollIdByOptionId(Long optionId) {
        String sql = "SELECT poll_id FROM poll_options WHERE id = ?";
        List<Long> list = jdbcTemplate.query(sql, (rs, rowNum) -> rs.getLong(1), optionId);
        return list.isEmpty() ? null : list.get(0);
    }

    public boolean hasUserVoted(Long userId, Long pollId) {
        String sql = "SELECT 1 FROM votes WHERE user_id = ? AND poll_id = ? LIMIT 1";
        List<Integer> list = jdbcTemplate.query(sql, (rs, rn) -> rs.getInt(1), userId, pollId);
        return !list.isEmpty();
    }

    public int insertVote(Long userId, Long pollId, Long optionId) {
        String sql = "INSERT INTO votes(user_id, poll_id, option_id) VALUES (?, ?, ?)";
        return jdbcTemplate.update(sql, userId, pollId, optionId);
    }

    public Optional<Long> findVotedOptionId(Long userId, Long pollId) {
        String sql = "SELECT option_id FROM votes WHERE user_id = ? AND poll_id = ?";
        List<Long> list = jdbcTemplate.query(sql, (rs, rn) -> rs.getLong(1), userId, pollId);
        return list.isEmpty() ? Optional.empty() : Optional.of(list.get(0));
    }

    public int deleteVote(Long userId, Long pollId) {
        String sql = "DELETE FROM votes WHERE user_id = ? AND poll_id = ?";
        return jdbcTemplate.update(sql, userId, pollId);
    }

    public int decrementVote(Long optionId) {
        String sql = "UPDATE poll_options SET votes = GREATEST(votes - 1, 0) WHERE id = ?";
        return jdbcTemplate.update(sql, optionId);
    }

    public int deletePollByOwner(Long pollId, Long ownerId) {
        String sql = "DELETE FROM polls WHERE id = ? AND user_id = ?";
        return jdbcTemplate.update(sql, pollId, ownerId);
    }
}
