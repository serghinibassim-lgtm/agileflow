package com.bassim.agilflowplatforme.repositories;

import com.bassim.agilflowplatforme.entities.Organization;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface OrganizationRepository extends JpaRepository<Organization,UUID> {
}
