package com.taskmanager.dto;

import com.taskmanager.model.Task;
import lombok.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class TaskDTO {
    public Long id;
    public String title;
    public String description;
    public String status;
    public String priority;
    public Long projectId;
    public String projectName;
    public UserDTO assignee;
    public UserDTO createdBy;
    public LocalDate deadline;
    public boolean overdue;
    public LocalDateTime createdAt;
    public LocalDateTime updatedAt;

    public static TaskDTO from(Task t) {
        return TaskDTO.builder()
                .id(t.getId())
                .title(t.getTitle())
                .description(t.getDescription())
                .status(t.getStatus().name())
                .priority(t.getPriority().name())
                .projectId(t.getProject().getId())
                .projectName(t.getProject().getName())
                .assignee(UserDTO.from(t.getAssignee()))
                .createdBy(UserDTO.from(t.getCreatedBy()))
                .deadline(t.getDeadline())
                .overdue(t.getDeadline() != null
                        && t.getDeadline().isBefore(LocalDate.now())
                        && t.getStatus() != Task.Status.DONE)
                .createdAt(t.getCreatedAt())
                .updatedAt(t.getUpdatedAt())
                .build();
    }
}
