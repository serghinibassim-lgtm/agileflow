package com.bassim.agilflowplatforme.repositories;

import com.bassim.agilflowplatforme.entities.TeamMember;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TeamMemberRepository extends JpaRepository<TeamMember,UUID> {
}
