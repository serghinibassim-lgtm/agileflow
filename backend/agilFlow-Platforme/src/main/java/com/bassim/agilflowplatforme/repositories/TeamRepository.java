package com.bassim.agilflowplatforme.repositories;

import com.bassim.agilflowplatforme.entities.Team;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TeamRepository extends JpaRepository<Team,UUID> {
}
