package com.greenmind.dto;

import jakarta.validation.constraints.Min;
import lombok.Data;

@Data
public class UpdatePointsRequest {
    @Min(0)
    private Integer points;
}

