package com.taskmanager.dto;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;
import java.time.LocalDate;

@Data
public class CreateTaskRequest {
    @NotBlank(message = "Task title is required") public String title;
    public String description;
    public String priority;
    public Long assigneeId;
    public LocalDate deadline;
}
