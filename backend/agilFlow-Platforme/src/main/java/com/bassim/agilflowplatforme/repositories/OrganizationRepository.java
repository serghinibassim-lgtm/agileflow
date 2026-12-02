package com.bassim.agilflowplatforme.repositories;

import com.bassim.agilflowplatforme.entities.Organization;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface OrganizationRepository extends JpaRepository<Organization,UUID> {
    List<Organization> findByDeletedTrueAndDeletedAtBefore(LocalDateTime threshold);
}
