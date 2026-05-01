package com.taskmanager.dto;
import lombok.Data;
import java.time.LocalDate;

@Data
public class UpdateTaskRequest {
    public String title;
    public String description;
    public String status;
    public String priority;
    public Long assigneeId;
    public LocalDate deadline;
}
