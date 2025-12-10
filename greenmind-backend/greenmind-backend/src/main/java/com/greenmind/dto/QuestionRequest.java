package com.greenmind.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.util.List;

@Data
public class QuestionRequest {
    @NotBlank(message = "Question content is required")
    private String content;

    @Size(min = 2, message = "At least 2 responses are required")
    private List<@NotBlank(message = "Response cannot be blank") String> responses;

    @NotBlank(message = "Correct response is required")
    private String correctResponse;
}

