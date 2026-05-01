package com.taskmanager.controller;

import com.taskmanager.dto.*;
import com.taskmanager.service.TaskService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class TaskController {

    private final TaskService taskService;

    // GET /api/projects/{projectId}/tasks
    @GetMapping("/projects/{projectId}/tasks")
    public ResponseEntity<List<TaskDTO>> getTasksByProject(@PathVariable Long projectId,
                                                            Authentication auth) {
        return ResponseEntity.ok(taskService.getTasksByProject(projectId, userId(auth)));
    }

    // GET /api/tasks/{id}
    @GetMapping("/tasks/{id}")
    public ResponseEntity<TaskDTO> getTask(@PathVariable Long id, Authentication auth) {
        return ResponseEntity.ok(taskService.getTask(id, userId(auth)));
    }

    // POST /api/projects/{projectId}/tasks
    @PostMapping("/projects/{projectId}/tasks")
    public ResponseEntity<TaskDTO> createTask(@PathVariable Long projectId,
                                               @Valid @RequestBody CreateTaskRequest req,
                                               Authentication auth) {
        return ResponseEntity.status(201).body(taskService.createTask(projectId, req, userId(auth)));
    }

    // PUT /api/tasks/{id}
    @PutMapping("/tasks/{id}")
    public ResponseEntity<TaskDTO> updateTask(@PathVariable Long id,
                                               @RequestBody UpdateTaskRequest req,
                                               Authentication auth) {
        return ResponseEntity.ok(taskService.updateTask(id, req, userId(auth)));
    }

    // DELETE /api/tasks/{id}
    @DeleteMapping("/tasks/{id}")
    public ResponseEntity<Void> deleteTask(@PathVariable Long id, Authentication auth) {
        taskService.deleteTask(id, userId(auth));
        return ResponseEntity.noContent().build();
    }

    // GET /api/tasks/my  — current user's assigned tasks
    @GetMapping("/tasks/my")
    public ResponseEntity<List<TaskDTO>> getMyTasks(Authentication auth) {
        return ResponseEntity.ok(taskService.getMyTasks(userId(auth)));
    }

    // GET /api/tasks/overdue
    @GetMapping("/tasks/overdue")
    public ResponseEntity<List<TaskDTO>> getOverdueTasks(Authentication auth) {
        return ResponseEntity.ok(taskService.getOverdueTasks(userId(auth)));
    }

    private Long userId(Authentication auth) {
        return (Long) auth.getPrincipal();
    }
}
