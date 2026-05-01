package com.taskmanager.service;

import com.taskmanager.dto.*;
import com.taskmanager.model.*;
import com.taskmanager.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class TaskService {

    private final TaskRepository taskRepository;
    private final ProjectRepository projectRepository;
    private final ProjectMemberRepository memberRepository;
    private final UserRepository userRepository;

    public List<TaskDTO> getTasksByProject(Long projectId, Long userId) {
        assertProjectAccess(projectId, userId);
        return taskRepository.findByProjectId(projectId)
                .stream().map(TaskDTO::from).collect(Collectors.toList());
    }

    public TaskDTO getTask(Long taskId, Long userId) {
        Task task = findTask(taskId);
        assertProjectAccess(task.getProject().getId(), userId);
        return TaskDTO.from(task);
    }

    @Transactional
    public TaskDTO createTask(Long projectId, CreateTaskRequest req, Long creatorId) {
        assertProjectAccess(projectId, creatorId);

        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new RuntimeException("Project not found."));
        User creator = userRepository.findById(creatorId)
                .orElseThrow(() -> new RuntimeException("User not found."));

        User assignee = null;
        if (req.getAssigneeId() != null) {
            assignee = userRepository.findById(req.getAssigneeId())
                    .orElseThrow(() -> new RuntimeException("Assignee not found."));
        }

        Task.Priority priority = Task.Priority.MEDIUM;
        if (req.getPriority() != null) {
            try { priority = Task.Priority.valueOf(req.getPriority().toUpperCase()); }
            catch (IllegalArgumentException ignored) {}
        }

        Task task = Task.builder()
                .title(req.getTitle())
                .description(req.getDescription())
                .priority(priority)
                .project(project)
                .assignee(assignee)
                .createdBy(creator)
                .deadline(req.getDeadline())
                .build();

        return TaskDTO.from(taskRepository.save(task));
    }

    @Transactional
    public TaskDTO updateTask(Long taskId, UpdateTaskRequest req, Long userId) {
        Task task = findTask(taskId);
        assertProjectAccess(task.getProject().getId(), userId);

        if (req.getTitle() != null && !req.getTitle().isBlank()) task.setTitle(req.getTitle());
        if (req.getDescription() != null) task.setDescription(req.getDescription());
        if (req.getDeadline() != null) task.setDeadline(req.getDeadline());

        if (req.getStatus() != null) {
            try { task.setStatus(Task.Status.valueOf(req.getStatus().toUpperCase())); }
            catch (IllegalArgumentException ignored) {}
        }
        if (req.getPriority() != null) {
            try { task.setPriority(Task.Priority.valueOf(req.getPriority().toUpperCase())); }
            catch (IllegalArgumentException ignored) {}
        }
        if (req.getAssigneeId() != null) {
            User assignee = userRepository.findById(req.getAssigneeId())
                    .orElseThrow(() -> new RuntimeException("Assignee not found."));
            task.setAssignee(assignee);
        }

        return TaskDTO.from(taskRepository.save(task));
    }

    @Transactional
    public void deleteTask(Long taskId, Long userId) {
        Task task = findTask(taskId);
        assertProjectAccess(task.getProject().getId(), userId);
        taskRepository.delete(task);
    }

    public List<TaskDTO> getMyTasks(Long userId) {
        return taskRepository.findActiveTasksByAssignee(userId)
                .stream().map(TaskDTO::from).collect(Collectors.toList());
    }

    public List<TaskDTO> getOverdueTasks(Long userId) {
        return taskRepository.findOverdueTasksByAssignee(userId, LocalDate.now())
                .stream().map(TaskDTO::from).collect(Collectors.toList());
    }

    // ─── Helpers ─────────────────────────────────────────────────────────────

    private void assertProjectAccess(Long projectId, Long userId) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new RuntimeException("Project not found."));
        boolean isOwner  = project.getOwner().getId().equals(userId);
        boolean isMember = memberRepository.existsByProjectIdAndUserId(projectId, userId);
        if (!isOwner && !isMember) {
            throw new RuntimeException("Access denied to this project.");
        }
    }

    private Task findTask(Long taskId) {
        return taskRepository.findById(taskId)
                .orElseThrow(() -> new RuntimeException("Task not found."));
    }
}
