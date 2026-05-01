package com.taskmanager.repository;

import com.taskmanager.model.Project;
import com.taskmanager.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ProjectRepository extends JpaRepository<Project, Long> {

    List<Project> findByOwner(User owner);

    @Query("SELECT DISTINCT p FROM Project p LEFT JOIN p.members pm " +
           "WHERE p.owner.id = :userId OR pm.user.id = :userId " +
           "ORDER BY p.createdAt DESC")
    List<Project> findAllByMemberOrOwner(@Param("userId") Long userId);

    @Query("SELECT DISTINCT p FROM Project p LEFT JOIN p.members pm WHERE pm.user.id = :userId")
    List<Project> findByMember(@Param("userId") Long userId);
}
