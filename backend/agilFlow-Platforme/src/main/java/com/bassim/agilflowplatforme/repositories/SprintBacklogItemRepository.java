package com.bassim.agilflowplatforme.repositories;

import com.bassim.agilflowplatforme.entities.SprintBacklogItem;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SprintBacklogItemRepository extends JpaRepository<SprintBacklogItem,UUID> {
}
