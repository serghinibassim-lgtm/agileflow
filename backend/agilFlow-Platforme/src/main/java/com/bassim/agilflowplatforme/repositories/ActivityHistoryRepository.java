package com.bassim.agilflowplatforme.repositories;

import com.bassim.agilflowplatforme.entities.ActivityHistory;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ActivityHistoryRepository extends JpaRepository<ActivityHistory,UUID> {
}
