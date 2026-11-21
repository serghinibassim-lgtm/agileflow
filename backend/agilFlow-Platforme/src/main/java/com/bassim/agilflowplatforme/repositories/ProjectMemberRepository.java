package com.bassim.agilflowplatforme.repositories;

import com.bassim.agilflowplatforme.entities.ProjectMember;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProjectMemberRepository extends JpaRepository<ProjectMember,UUID> {
}
