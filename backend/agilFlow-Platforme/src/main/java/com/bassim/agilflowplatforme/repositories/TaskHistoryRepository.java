package com.bassim.agilflowplatforme.repositories;

import com.bassim.agilflowplatforme.entities.TaskHistory;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TaskHistoryRepository extends JpaRepository<TaskHistory,UUID> {
}
