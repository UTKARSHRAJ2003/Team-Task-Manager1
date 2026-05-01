package com.taskmanager.controller;

import com.taskmanager.dto.*;
import com.taskmanager.service.ProjectService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/projects")
@RequiredArgsConstructor
public class ProjectController {

    private final ProjectService projectService;

    // GET /api/projects  — all projects user is owner/member of
    @GetMapping
    public ResponseEntity<List<ProjectDTO>> getMyProjects(Authentication auth) {
        return ResponseEntity.ok(projectService.getMyProjects(userId(auth)));
    }

    // GET /api/projects/{id}
    @GetMapping("/{id}")
    public ResponseEntity<ProjectDTO> getProject(@PathVariable Long id, Authentication auth) {
        return ResponseEntity.ok(projectService.getProject(id, userId(auth)));
    }

    // POST /api/projects
    @PostMapping
    public ResponseEntity<ProjectDTO> createProject(@Valid @RequestBody CreateProjectRequest req, Authentication auth) {
        return ResponseEntity.status(201).body(projectService.createProject(req, userId(auth)));
    }

    // PUT /api/projects/{id}
    @PutMapping("/{id}")
    public ResponseEntity<ProjectDTO> updateProject(@PathVariable Long id,
                                                     @RequestBody UpdateProjectRequest req,
                                                     Authentication auth) {
        return ResponseEntity.ok(projectService.updateProject(id, req, userId(auth)));
    }

    // DELETE /api/projects/{id}
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteProject(@PathVariable Long id, Authentication auth) {
        projectService.deleteProject(id, userId(auth));
        return ResponseEntity.noContent().build();
    }

    // ─── Member Management ────────────────────────────────────────────────────

    // GET /api/projects/{id}/members
    @GetMapping("/{id}/members")
    public ResponseEntity<List<UserDTO>> getMembers(@PathVariable Long id, Authentication auth) {
        return ResponseEntity.ok(projectService.getMembers(id, userId(auth)));
    }

    // POST /api/projects/{id}/members
    @PostMapping("/{id}/members")
    public ResponseEntity<Void> addMember(@PathVariable Long id,
                                          @Valid @RequestBody AddMemberRequest req,
                                          Authentication auth) {
        projectService.addMember(id, req, userId(auth));
        return ResponseEntity.status(201).build();
    }

    // DELETE /api/projects/{id}/members/{userId}
    @DeleteMapping("/{id}/members/{memberId}")
    public ResponseEntity<Void> removeMember(@PathVariable Long id,
                                              @PathVariable Long memberId,
                                              Authentication auth) {
        projectService.removeMember(id, memberId, userId(auth));
        return ResponseEntity.noContent().build();
    }

    private Long userId(Authentication auth) {
        return (Long) auth.getPrincipal();
    }
}
