package com.bassim.agilflowplatforme.repositories;

import com.bassim.agilflowplatforme.entities.ProductBacklogItem;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProductBacklogItemRepository extends JpaRepository<ProductBacklogItem,UUID> {
}
