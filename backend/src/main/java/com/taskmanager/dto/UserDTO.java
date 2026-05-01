package com.taskmanager.dto;
import com.taskmanager.model.User;
import lombok.*;
import java.time.LocalDateTime;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class UserDTO {
    public Long id;
    public String name;
    public String email;
    public String role;
    public LocalDateTime createdAt;

    public static UserDTO from(User u) {
        if (u == null) return null;
        return UserDTO.builder().id(u.getId()).name(u.getName())
                .email(u.getEmail()).role(u.getRole().name())
                .createdAt(u.getCreatedAt()).build();
    }
}
