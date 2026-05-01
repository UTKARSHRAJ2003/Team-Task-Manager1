package com.taskmanager.repository;

import com.taskmanager.model.Task;
import com.taskmanager.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface TaskRepository extends JpaRepository<Task, Long> {

    List<Task> findByProjectId(Long projectId);

    List<Task> findByAssignee(User assignee);

    List<Task> findByAssigneeId(Long assigneeId);

    List<Task> findByCreatedById(Long userId);

    @Query("SELECT t FROM Task t WHERE t.assignee.id = :userId AND t.status != 'DONE'")
    List<Task> findActiveTasksByAssignee(@Param("userId") Long userId);

    @Query("SELECT t FROM Task t WHERE t.deadline < :today AND t.status != 'DONE'")
    List<Task> findOverdueTasks(@Param("today") LocalDate today);

    @Query("SELECT t FROM Task t WHERE t.assignee.id = :userId AND t.deadline < :today AND t.status != 'DONE'")
    List<Task> findOverdueTasksByAssignee(@Param("userId") Long userId, @Param("today") LocalDate today);

    @Query("SELECT t FROM Task t WHERE t.project.id IN " +
           "(SELECT DISTINCT p.id FROM Project p LEFT JOIN p.members pm " +
           " WHERE p.owner.id = :userId OR pm.user.id = :userId)")
    List<Task> findAllTasksVisibleToUser(@Param("userId") Long userId);

    long countByProjectId(Long projectId);

    long countByProjectIdAndStatus(Long projectId, Task.Status status);
}
