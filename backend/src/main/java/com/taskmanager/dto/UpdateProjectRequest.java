package com.taskmanager.dto;
import lombok.Data;
import java.time.LocalDate;

@Data
public class UpdateProjectRequest {
    public String name;
    public String description;
    public String status;
    public LocalDate deadline;
}
