package com.taskmanager.service;

import com.taskmanager.dto.*;
import com.taskmanager.model.*;
import com.taskmanager.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ProjectService {

    private final ProjectRepository projectRepository;
    private final UserRepository userRepository;
    private final ProjectMemberRepository memberRepository;
    private final TaskRepository taskRepository;

    public List<ProjectDTO> getMyProjects(Long userId) {
        return projectRepository.findAllByMemberOrOwner(userId)
                .stream().map(this::toDTO).collect(Collectors.toList());
    }

    public ProjectDTO getProject(Long projectId, Long userId) {
        Project p = findProjectAccessible(projectId, userId);
        return toDTO(p);
    }

    @Transactional
    public ProjectDTO createProject(CreateProjectRequest req, Long ownerId) {
        User owner = userRepository.findById(ownerId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Project project = Project.builder()
                .name(req.getName())
                .description(req.getDescription())
                .deadline(req.getDeadline())
                .owner(owner)
                .build();

        project = projectRepository.save(project);

        // Owner is also a member with ADMIN role
        ProjectMember ownerMember = ProjectMember.builder()
                .project(project)
                .user(owner)
                .role(User.Role.ADMIN)
                .build();
        memberRepository.save(ownerMember);

        return toDTO(project);
    }

    @Transactional
    public ProjectDTO updateProject(Long projectId, UpdateProjectRequest req, Long userId) {
        Project project = findProjectAccessible(projectId, userId);
        checkProjectAdmin(projectId, userId, project);

        if (req.getName() != null && !req.getName().isBlank()) project.setName(req.getName());
        if (req.getDescription() != null) project.setDescription(req.getDescription());
        if (req.getDeadline() != null) project.setDeadline(req.getDeadline());
        if (req.getStatus() != null) {
            try { project.setStatus(Project.Status.valueOf(req.getStatus().toUpperCase())); }
            catch (IllegalArgumentException ignored) {}
        }

        return toDTO(projectRepository.save(project));
    }

    @Transactional
    public void deleteProject(Long projectId, Long userId) {
        Project project = findProjectAccessible(projectId, userId);
        if (!project.getOwner().getId().equals(userId)) {
            throw new RuntimeException("Only the project owner can delete the project.");
        }
        projectRepository.delete(project);
    }

    // ─── Member Management ────────────────────────────────────────────────────

    public List<UserDTO> getMembers(Long projectId, Long userId) {
        findProjectAccessible(projectId, userId);
        return memberRepository.findByProjectId(projectId)
                .stream().map(pm -> UserDTO.from(pm.getUser()))
                .collect(Collectors.toList());
    }

    @Transactional
    public void addMember(Long projectId, AddMemberRequest req, Long requesterId) {
        Project project = findProjectAccessible(projectId, requesterId);
        checkProjectAdmin(projectId, requesterId, project);

        User userToAdd = userRepository.findById(req.getUserId())
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (memberRepository.existsByProjectIdAndUserId(projectId, req.getUserId())) {
            throw new RuntimeException("User is already a member of this project.");
        }

        User.Role role = User.Role.MEMBER;
        if ("ADMIN".equalsIgnoreCase(req.getRole())) role = User.Role.ADMIN;

        ProjectMember member = ProjectMember.builder()
                .project(project).user(userToAdd).role(role).build();
        memberRepository.save(member);
    }

    @Transactional
    public void removeMember(Long projectId, Long memberId, Long requesterId) {
        Project project = findProjectAccessible(projectId, requesterId);
        checkProjectAdmin(projectId, requesterId, project);

        if (project.getOwner().getId().equals(memberId)) {
            throw new RuntimeException("Cannot remove the project owner.");
        }
        memberRepository.deleteByProjectIdAndUserId(projectId, memberId);
    }

    // ─── Helpers ─────────────────────────────────────────────────────────────

    private Project findProjectAccessible(Long projectId, Long userId) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new RuntimeException("Project not found."));

        boolean isOwner = project.getOwner().getId().equals(userId);
        boolean isMember = memberRepository.existsByProjectIdAndUserId(projectId, userId);
        if (!isOwner && !isMember) {
            throw new RuntimeException("Access denied to this project.");
        }
        return project;
    }

    private void checkProjectAdmin(Long projectId, Long userId, Project project) {
        boolean isOwner = project.getOwner().getId().equals(userId);
        boolean isProjectAdmin = memberRepository.findByProjectIdAndUserId(projectId, userId)
                .map(pm -> pm.getRole() == User.Role.ADMIN).orElse(false);
        if (!isOwner && !isProjectAdmin) {
            throw new RuntimeException("Only project admins can perform this action.");
        }
    }

    private ProjectDTO toDTO(Project p) {
        long total = taskRepository.countByProjectId(p.getId());
        long done  = taskRepository.countByProjectIdAndStatus(p.getId(), com.taskmanager.model.Task.Status.DONE);
        int members = memberRepository.findByProjectId(p.getId()).size();

        return ProjectDTO.builder()
                .id(p.getId())
                .name(p.getName())
                .description(p.getDescription())
                .status(p.getStatus().name())
                .owner(UserDTO.from(p.getOwner()))
                .deadline(p.getDeadline())
                .createdAt(p.getCreatedAt())
                .totalTasks(total)
                .doneTasks(done)
                .memberCount(members)
                .build();
    }
}
