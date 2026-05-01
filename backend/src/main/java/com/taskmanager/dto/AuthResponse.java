package com.taskmanager.dto;
import lombok.*;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class AuthResponse {
    public String token;
    public UserDTO user;
}
