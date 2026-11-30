package com.bassim.agilflowplatforme.services;

import com.bassim.agilflowplatforme.dto.organization.CreateOrganizationRequest;
import com.bassim.agilflowplatforme.dto.organization.OrganizationResponse;
import com.bassim.agilflowplatforme.dto.organization.UpdateOrganizationRequest;
import com.bassim.agilflowplatforme.entities.Organization;
import com.bassim.agilflowplatforme.entities.User;
import com.bassim.agilflowplatforme.enums.RoleName;
import com.bassim.agilflowplatforme.exception.ResourceNotFoundException;
import com.bassim.agilflowplatforme.mappers.OrganizationMapper;
import com.bassim.agilflowplatforme.repositories.OrganizationRepository;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@Transactional
public class OrganizationService {

    private final OrganizationRepository organizationRepository;
    private final UserService userService;

    @PersistenceContext
    private EntityManager entityManager;

    public OrganizationService(OrganizationRepository organizationRepository, UserService userService) {
        this.organizationRepository = organizationRepository;
        this.userService = userService;
    }

    public List<OrganizationResponse> findAll() {
        User currentUser = userService.getCurrentUser();
        boolean adminSys = currentUser != null && currentUser.getRoles().stream().anyMatch(r -> r.getRole() == RoleName.ADMIN_SYS);
        return organizationRepository.findAll().stream()
                .filter(o -> adminSys || (currentUser != null && currentUser.getOrganization() != null && currentUser.getOrganization().getId().equals(o.getId())))
                .map(OrganizationMapper::toResponse)
                .toList();
    }

    public OrganizationResponse findById(UUID id) {
        Organization organization = organizationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Organization not found with id: " + id));
        User currentUser = userService.getCurrentUser();
        boolean adminSys = currentUser != null && currentUser.getRoles().stream().anyMatch(r -> r.getRole() == RoleName.ADMIN_SYS);
        if (!adminSys && currentUser != null && currentUser.getOrganization() != null && !currentUser.getOrganization().getId().equals(organization.getId())) {
            throw new ResourceNotFoundException("Organization not found with id: " + id);
        }
        return OrganizationMapper.toResponse(organization);
    }

    public OrganizationResponse create(CreateOrganizationRequest request) {
        Organization organization = OrganizationMapper.toEntity(request);
        return OrganizationMapper.toResponse(organizationRepository.save(organization));
    }

    public OrganizationResponse update(UUID id, UpdateOrganizationRequest request) {
        Organization organization = organizationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Organization not found with id: " + id));
        OrganizationMapper.updateEntity(organization, request);
        return OrganizationMapper.toResponse(organizationRepository.save(organization));
    }

    /**
     * Supprime l'organisation et toutes ses données associées :
     * projets, équipes, utilisateurs, sprints, backlog, tâches, commentaires,
     * historiques, notifications et membres.
     */
    public void deleteById(UUID id) {
        if (!organizationRepository.existsById(id)) {
            throw new ResourceNotFoundException("Organization not found with id: " + id);
        }

        // 1. Données liées aux tâches des projets de l'organisation
        executeUpdate("""
                DELETE FROM TaskHistory th
                WHERE th.task.id IN (
                    SELECT t.id FROM Task t
                    WHERE t.sprintBacklogItem.sprint.project.organization.id = :orgId
                )
                """, id);
        executeUpdate("""
                DELETE FROM Comment c
                WHERE c.task.id IN (
                    SELECT t.id FROM Task t
                    WHERE t.sprintBacklogItem.sprint.project.organization.id = :orgId
                )
                """, id);
        executeUpdate("""
                DELETE FROM Task t
                WHERE t.sprintBacklogItem.sprint.project.organization.id = :orgId
                """, id);
        executeUpdate("""
                DELETE FROM SprintBacklogItem sbi
                WHERE sbi.sprint.project.organization.id = :orgId
                """, id);
        executeUpdate("""
                DELETE FROM AcceptanceCriterion ac
                WHERE ac.backlogItem.project.organization.id = :orgId
                """, id);
        executeUpdate("""
                DELETE FROM Sprint s
                WHERE s.project.organization.id = :orgId
                """, id);
        executeUpdate("""
                DELETE FROM ProductBacklogItem pbi
                WHERE pbi.project.organization.id = :orgId
                """, id);

        // 2. Membres des projets et des équipes
        executeUpdate("""
                DELETE FROM ProjectMember pm
                WHERE pm.project.organization.id = :orgId
                   OR pm.user.organization.id = :orgId
                """, id);
        executeUpdate("""
                DELETE FROM TeamMember tm
                WHERE tm.team.organization.id = :orgId
                   OR tm.user.organization.id = :orgId
                """, id);

        // 3. Données liées aux utilisateurs de l'organisation
        executeUpdate("DELETE FROM Notification n WHERE n.recipient.organization.id = :orgId", id);
        executeUpdate("DELETE FROM ActivityHistory ah WHERE ah.performedBy.organization.id = :orgId", id);
        executeUpdate("DELETE FROM TaskHistory th WHERE th.performedBy.organization.id = :orgId", id);
        executeUpdate("DELETE FROM Comment c WHERE c.author.organization.id = :orgId", id);

        // 4. Table de jointure des rôles utilisateurs
        entityManager.createNativeQuery("""
                DELETE FROM user_tables
                WHERE user_id IN (SELECT user_id FROM users WHERE organization_id = :orgId)
                """)
                .setParameter("orgId", id)
                .executeUpdate();

        // 5. Projets, équipes, utilisateurs puis l'organisation
        executeUpdate("DELETE FROM Project p WHERE p.organization.id = :orgId", id);
        executeUpdate("DELETE FROM Team t WHERE t.organization.id = :orgId", id);
        executeUpdate("DELETE FROM User u WHERE u.organization.id = :orgId", id);
        executeUpdate("DELETE FROM Organization o WHERE o.id = :orgId", id);

        entityManager.flush();
        entityManager.clear();
    }

    private void executeUpdate(String jpql, UUID organizationId) {
        entityManager.createQuery(jpql)
                .setParameter("orgId", organizationId)
                .executeUpdate();
    }
}