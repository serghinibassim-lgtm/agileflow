package com.bassim.agilflowplatforme.repositories;

import com.bassim.agilflowplatforme.entities.Task;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TaskRepository extends JpaRepository<Task,UUID> {
}
