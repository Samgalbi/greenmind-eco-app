package com.greenmind.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class CreateUserRequest {
    @NotBlank
    private String name;

    private String surname;

    private String address;

    @NotBlank
    @Email
    private String email;
}

