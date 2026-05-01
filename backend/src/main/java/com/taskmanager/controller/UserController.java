package com.taskmanager.controller;

import com.taskmanager.dto.*;
import com.taskmanager.service.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class UserController {

    private final UserService     userService;
    private final DashboardService dashboardService;

    // GET /api/dashboard
    @GetMapping("/dashboard")
    public ResponseEntity<DashboardDTO> getDashboard(Authentication auth) {
        return ResponseEntity.ok(dashboardService.getDashboard(userId(auth)));
    }

    // GET /api/users — list all users (for member assignment dropdowns)
    @GetMapping("/users")
    public ResponseEntity<List<UserDTO>> getAllUsers(
            @RequestParam(required = false) String search) {
        if (search != null && !search.isBlank()) {
            return ResponseEntity.ok(userService.searchUsers(search));
        }
        return ResponseEntity.ok(userService.getAllUsers());
    }

    // GET /api/users/{id}
    @GetMapping("/users/{id}")
    public ResponseEntity<UserDTO> getUser(@PathVariable Long id) {
        return ResponseEntity.ok(userService.getUser(id));
    }

    // DELETE /api/users/{id} — admin only
    @DeleteMapping("/users/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteUser(@PathVariable Long id) {
        userService.deleteUser(id);
        return ResponseEntity.noContent().build();
    }

    private Long userId(Authentication auth) {
        return (Long) auth.getPrincipal();
    }
}
