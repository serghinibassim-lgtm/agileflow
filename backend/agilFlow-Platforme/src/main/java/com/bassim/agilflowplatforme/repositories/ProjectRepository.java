package com.bassim.agilflowplatforme.repositories;

import com.bassim.agilflowplatforme.entities.Project;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProjectRepository extends JpaRepository<Project,UUID> {
    List<Project> findByDeletedTrueAndDeletedAtBefore(LocalDateTime threshold);
}
