package com.bassim.agilflowplatforme;

import com.bassim.agilflowplatforme.entities.Organization;
import com.bassim.agilflowplatforme.entities.Project;
import com.bassim.agilflowplatforme.entities.User;
import com.bassim.agilflowplatforme.repositories.OrganizationRepository;
import com.bassim.agilflowplatforme.repositories.ProjectRepository;
import com.bassim.agilflowplatforme.repositories.UserRepository;
import com.bassim.agilflowplatforme.services.OrganizationService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.testcontainers.containers.PostgreSQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

@Testcontainers
@SpringBootTest
class OrganizationDeletionIntegrationTest {

    @Container
    static PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>("postgres:17")
            .withDatabaseName("agileflow-db")
            .withUsername("bassim")
            .withPassword("123");

    @DynamicPropertySource
    static void configureProperties(DynamicPropertyRegistry registry) {
        registry.add("spring.datasource.url", postgres::getJdbcUrl);
        registry.add("spring.datasource.username", postgres::getUsername);
        registry.add("spring.datasource.password", postgres::getPassword);
        registry.add("spring.flyway.enabled", () -> "true");
        registry.add("spring.jpa.hibernate.ddl-auto", () -> "validate");
    }

    @Autowired
    private OrganizationService organizationService;

    @Autowired
    private OrganizationRepository organizationRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ProjectRepository projectRepository;

    @Test
    void deletingOrganizationCascadesToUsersAndProjects() {
        Organization organization = new Organization();
        organization.setName("Test Org");
        organization.setEmail("test-org-" + UUID.randomUUID() + "@gmail.com");
        organization = organizationRepository.save(organization);

        User user = new User();
        user.setFirstname("Test");
        user.setLastname("User");
        user.setEmail("test-user-" + UUID.randomUUID() + "@gmail.com");
        user.setPassword("pwd");
        user.setOrganization(organization);
        user = userRepository.save(user);

        Project project = new Project();
        project.setName("Test Project");
        project.setStartDate(java.time.LocalDate.now());
        project.setEndDate(java.time.LocalDate.now().plusDays(1));
        project.setStatus(com.bassim.agilflowplatforme.enums.ProjectStatus.ACTIVE);
        project.setOrganization(organization);
        project = projectRepository.save(project);

        UUID orgId = organization.getId();
        String userId = user.getUser_id();
        UUID projectId = project.getId();

        organizationService.deleteById(orgId);

        assertThat(organizationRepository.findById(orgId)).isEmpty();
        assertThat(userRepository.findById(userId)).isEmpty();
        assertThat(projectRepository.findById(projectId)).isEmpty();
    }
}