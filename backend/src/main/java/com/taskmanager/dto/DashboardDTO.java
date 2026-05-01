package com.taskmanager.dto;
import lombok.*;
import java.util.List;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class DashboardDTO {
    public long totalProjects;
    public long totalTasks;
    public long todoTasks;
    public long inProgressTasks;
    public long reviewTasks;
    public long doneTasks;
    public long overdueTasks;
    public List<TaskDTO> recentTasks;
    public List<ProjectDTO> recentProjects;
}
