package com.pollpulse.model;

public class PollOption {
    private Long id;
    private Long pollId;
    private String optionText;
    private int votes;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getPollId() { return pollId; }
    public void setPollId(Long pollId) { this.pollId = pollId; }

    public String getOptionText() { return optionText; }
    public void setOptionText(String optionText) { this.optionText = optionText; }

    public int getVotes() { return votes; }
    public void setVotes(int votes) { this.votes = votes; }
}



