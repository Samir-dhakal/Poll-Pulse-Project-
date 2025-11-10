package com.pollpulse.controller.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;
import java.util.List;

public class CreatePollRequest {
    @NotBlank
    @Size(max = 500)
    private String question;

    @NotEmpty
    @Size(min = 2, max = 10)
    private List<@NotBlank @Size(max = 255) String> options;

    public String getQuestion() { return question; }
    public void setQuestion(String question) { this.question = question; }

    public List<String> getOptions() { return options; }
    public void setOptions(List<String> options) { this.options = options; }
}



