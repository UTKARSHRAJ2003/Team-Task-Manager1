package com.taskmanager.service;

import com.taskmanager.dto.*;
import com.taskmanager.model.Task;
import com.taskmanager.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final ProjectRepository projectRepository;
    private final TaskRepository    taskRepository;
    private final ProjectMemberRepository memberRepository;

    public DashboardDTO getDashboard(Long userId) {
        List<com.taskmanager.model.Project> projects = projectRepository.findAllByMemberOrOwner(userId);
        List<com.taskmanager.model.Task>    allTasks  = taskRepository.findAllTasksVisibleToUser(userId);

        long todo       = allTasks.stream().filter(t -> t.getStatus() == Task.Status.TODO).count();
        long inProgress = allTasks.stream().filter(t -> t.getStatus() == Task.Status.IN_PROGRESS).count();
        long review     = allTasks.stream().filter(t -> t.getStatus() == Task.Status.REVIEW).count();
        long done       = allTasks.stream().filter(t -> t.getStatus() == Task.Status.DONE).count();
        long overdue    = allTasks.stream().filter(t ->
                t.getDeadline() != null
                && t.getDeadline().isBefore(LocalDate.now())
                && t.getStatus() != Task.Status.DONE).count();

        List<TaskDTO> recentTasks = allTasks.stream()
                .sorted((a, b) -> b.getCreatedAt().compareTo(a.getCreatedAt()))
                .limit(5).map(TaskDTO::from).collect(Collectors.toList());

        List<ProjectDTO> recentProjects = projects.stream()
                .limit(5).map(p -> {
                    long total = taskRepository.countByProjectId(p.getId());
                    long pdone  = taskRepository.countByProjectIdAndStatus(p.getId(), Task.Status.DONE);
                    int members = memberRepository.findByProjectId(p.getId()).size();
                    return ProjectDTO.builder()
                            .id(p.getId()).name(p.getName()).description(p.getDescription())
                            .status(p.getStatus().name()).owner(UserDTO.from(p.getOwner()))
                            .deadline(p.getDeadline()).createdAt(p.getCreatedAt())
                            .totalTasks(total).doneTasks(pdone).memberCount(members).build();
                }).collect(Collectors.toList());

        return DashboardDTO.builder()
                .totalProjects(projects.size())
                .totalTasks(allTasks.size())
                .todoTasks(todo).inProgressTasks(inProgress)
                .reviewTasks(review).doneTasks(done)
                .overdueTasks(overdue)
                .recentTasks(recentTasks)
                .recentProjects(recentProjects)
                .build();
    }
}
