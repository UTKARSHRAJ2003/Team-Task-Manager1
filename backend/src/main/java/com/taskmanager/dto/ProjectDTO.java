package com.taskmanager.dto;
import lombok.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class ProjectDTO {
    public Long id;
    public String name;
    public String description;
    public String status;
    public UserDTO owner;
    public LocalDate deadline;
    public LocalDateTime createdAt;
    public long totalTasks;
    public long doneTasks;
    public int memberCount;
}
