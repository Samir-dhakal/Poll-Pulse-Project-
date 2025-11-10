package com.pollpulse.service;

import com.pollpulse.controller.dto.CreatePollRequest;
import com.pollpulse.dao.PollDao;
import com.pollpulse.model.Poll;
import com.pollpulse.model.PollOption;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class PollService {
    private final PollDao pollDao;

    public PollService(PollDao pollDao) {
        this.pollDao = pollDao;
    }

    @Transactional
    public Long createPoll(CreatePollRequest req, Long userId) {
        Long pollId = pollDao.insertPoll(req.getQuestion(), userId);
        pollDao.insertOptions(pollId, req.getOptions());
        return pollId;
    }

    public List<Poll> getAllPolls() {
        List<Poll> polls = pollDao.findAllPolls();
        for (Poll p : polls) {
            p.setOptions(pollDao.findOptionsByPollId(p.getId()));
        }
        return polls;
    }

    public Poll getPoll(Long pollId) {
        Poll poll = pollDao.findPollById(pollId);
        if (poll == null)
            return null;
        List<PollOption> options = pollDao.findOptionsByPollId(pollId);
        poll.setOptions(options);
        return poll;
    }

    @Transactional
    public boolean vote(Long pollId, Long optionId, Long userId) {
        Poll poll = pollDao.findPollById(pollId);
        if (poll == null || poll.isClosed())
            return false;

        Long optionPollId = pollDao.findPollIdByOptionId(optionId);
        if (optionPollId == null || !optionPollId.equals(pollId))
            return false;

        if (pollDao.hasUserVoted(userId, pollId))
            throw new IllegalArgumentException("Cannot vote two times in the same poll");

        int inserted = pollDao.insertVote(userId, pollId, optionId);
        if (inserted == 0)
            return false;
        int updated = pollDao.vote(optionId);
        return updated > 0;
    }

    @Transactional
    public boolean unvote(Long pollId, Long userId) {
        Poll poll = pollDao.findPollById(pollId);
        if (poll == null || poll.isClosed())
            return false;

        return pollDao.findVotedOptionId(userId, pollId)
                .map(optionId -> {
                    int deleted = pollDao.deleteVote(userId, pollId);
                    if (deleted == 0)
                        return false;
                    pollDao.decrementVote(optionId);
                    return true;
                })
                .orElse(false);
    }

    @Transactional
    public boolean close(Long pollId) {
        int updated = pollDao.closePoll(pollId);
        return updated > 0;
    }

    @Transactional
    public boolean deletePoll(Long pollId, Long ownerId) {
        // Will cascade delete options and votes via foreign keys
        int deleted = pollDao.deletePollByOwner(pollId, ownerId);
        return deleted > 0;
    }
}
