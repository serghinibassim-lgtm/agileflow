package com.bassim.agilflowplatforme.repositories;

import com.bassim.agilflowplatforme.entities.AcceptanceCriterion;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AcceptanceCriterionRepository extends JpaRepository<AcceptanceCriterion,UUID> {
}
