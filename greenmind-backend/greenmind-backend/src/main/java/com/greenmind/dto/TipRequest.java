package com.greenmind.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class TipRequest {
    @NotBlank(message = "Tip title is required")
    private String title;

    @NotNull(message = "Category ID is required")
    private Long categoryId;

    @NotBlank(message = "Tip description is required")
    private String description;
}

