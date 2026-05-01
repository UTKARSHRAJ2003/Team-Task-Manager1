package com.taskmanager.dto;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;
import java.time.LocalDate;

@Data
public class CreateProjectRequest {
    @NotBlank(message = "Project name is required") public String name;
    public String description;
    public LocalDate deadline;
}
