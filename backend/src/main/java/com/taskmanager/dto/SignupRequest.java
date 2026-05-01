package com.taskmanager.dto;
import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class SignupRequest {
    @NotBlank(message = "Name is required") public String name;
    @Email @NotBlank(message = "Email is required") public String email;
    @NotBlank @Size(min = 6, message = "Password must be at least 6 characters") public String password;
    public String role;
}
