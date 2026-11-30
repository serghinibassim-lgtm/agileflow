package com.bassim.agilflowplatforme.config;

import com.bassim.agilflowplatforme.entities.Organization;
import com.bassim.agilflowplatforme.entities.ProductBacklogItem;
import com.bassim.agilflowplatforme.entities.Project;
import com.bassim.agilflowplatforme.entities.ProjectMember;
import com.bassim.agilflowplatforme.entities.Role;
import com.bassim.agilflowplatforme.entities.Sprint;
import com.bassim.agilflowplatforme.entities.SprintBacklogItem;
import com.bassim.agilflowplatforme.entities.Task;
import com.bassim.agilflowplatforme.entities.Team;
import com.bassim.agilflowplatforme.entities.TeamMember;
import com.bassim.agilflowplatforme.entities.User;
import com.bassim.agilflowplatforme.enums.BacklogItemStatus;
import com.bassim.agilflowplatforme.enums.BacklogItemType;
import com.bassim.agilflowplatforme.enums.ProjectStatus;
import com.bassim.agilflowplatforme.enums.RoleName;
import com.bassim.agilflowplatforme.enums.SprintStatus;
import com.bassim.agilflowplatforme.enums.TaskPriority;
import com.bassim.agilflowplatforme.enums.TaskStatus;
import com.bassim.agilflowplatforme.repositories.OrganizationRepository;
import com.bassim.agilflowplatforme.repositories.ProductBacklogItemRepository;
import com.bassim.agilflowplatforme.repositories.ProjectMemberRepository;
import com.bassim.agilflowplatforme.repositories.ProjectRepository;
import com.bassim.agilflowplatforme.repositories.RoleRepository;
import com.bassim.agilflowplatforme.repositories.SprintBacklogItemRepository;
import com.bassim.agilflowplatforme.repositories.SprintRepository;
import com.bassim.agilflowplatforme.repositories.TaskRepository;
import com.bassim.agilflowplatforme.repositories.TeamMemberRepository;
import com.bassim.agilflowplatforme.repositories.TeamRepository;
import com.bassim.agilflowplatforme.repositories.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.LocalDate;
import java.util.HashSet;
import java.util.Set;

@Configuration
public class DataInitializer {

    public static final String DEFAULT_PASSWORD ="Password123";

    @Bean
    public CommandLineRunner initDatabase(
            UserRepository userRepository,
            RoleRepository roleRepository,
            OrganizationRepository organizationRepository,
            ProjectRepository projectRepository,
            TeamRepository teamRepository,
            SprintRepository sprintRepository,
            ProductBacklogItemRepository productBacklogItemRepository,
            SprintBacklogItemRepository sprintBacklogItemRepository,
            TaskRepository taskRepository,
            ProjectMemberRepository projectMemberRepository,
            TeamMemberRepository teamMemberRepository,
            PasswordEncoder passwordEncoder
    ) {
        return args -> {

            for (RoleName roleName : RoleName.values()) {
                if (roleRepository.findByRole(roleName) == null) {
                    Role role = new Role();
                    role.setRole(roleName);
                    roleRepository.save(role);
                }
            }

            Role adminSysRole = roleRepository.findByRole(RoleName.ADMIN_SYS);
            Role adminOrgRole = roleRepository.findByRole(RoleName.ADMIN_ORGANISATION);
            Role productOwnerRole = roleRepository.findByRole(RoleName.PRODUCT_OWNER);
            Role scrumMasterRole = roleRepository.findByRole(RoleName.SCRUM_MASTER);
            Role developpeurRole = roleRepository.findByRole(RoleName.DEVELOPPER);

            // Migrate legacy @agileflow.com emails to @gmail.com
            for (Organization org : organizationRepository.findAll()) {
                if (org.getEmail() != null && org.getEmail().endsWith("@agileflow.com")) {
                    org.setEmail(org.getEmail().replace("@agileflow.com", "@gmail.com"));
                    organizationRepository.save(org);
                }
            }

            Organization defaultOrganization = organizationRepository.findAll().stream().findFirst()
                    .orElseGet(() -> {
                        Organization organization = new Organization();
                        organization.setName("AgileFlow Default Organization");
                        organization.setEmail("contact@gmail.com");
                        organization.setDescription("Organisation de demonstration AgileFlow");
                        return organizationRepository.save(organization);
                    });
            if (defaultOrganization.getEmail() == null || defaultOrganization.getEmail().endsWith("@agileflow.com")) {
                defaultOrganization.setEmail("contact@gmail.com");
                organizationRepository.save(defaultOrganization);
            }

            for (User u : userRepository.findAll()) {
                if (u.getEmail() != null && u.getEmail().endsWith("@agileflow.com")) {
                    String newEmail = u.getEmail().replace("@agileflow.com", "@gmail.com");
                    if (userRepository.findByEmail(newEmail) == null) {
                        u.setEmail(newEmail);
                        userRepository.save(u);
                    }
                }
            }

            String encodedPassword = passwordEncoder.encode(DEFAULT_PASSWORD);

            createUserIfNotFound(userRepository, "Admin", "System", "admin.sys@gmail.com", encodedPassword, Set.of(adminSysRole), null);
            createUserIfNotFound(userRepository, "Admin", "Organisation", "admin.org@gmail.com", encodedPassword, Set.of(adminOrgRole), defaultOrganization);
            createUserIfNotFound(userRepository, "Product", "Owner", "po@gmail.com", encodedPassword, Set.of(productOwnerRole), defaultOrganization);
            createUserIfNotFound(userRepository, "Scrum", "Master", "sm@gmail.com", encodedPassword, Set.of(scrumMasterRole), defaultOrganization);
            createUserIfNotFound(userRepository, "Dev", "Junior", "dev@gmail.com", encodedPassword, Set.of(developpeurRole), defaultOrganization);
            createUserIfNotFound(userRepository, "Lead", "Dev", "lead.dev@gmail.com", encodedPassword, Set.of(developpeurRole, scrumMasterRole), defaultOrganization);
            createUserIfNotFound(userRepository, "Super", "Admin", "superadmin@gmail.com", encodedPassword, Set.of(adminSysRole, adminOrgRole), defaultOrganization);
            createUserIfNotFound(userRepository, "Arobas", "User", "arobas@gmail.com", encodedPassword, Set.of(developpeurRole), defaultOrganization);

            // Complete demo data: project, team, sprint, backlog, task
            Project defaultProject;
            if (projectRepository.count() == 0) {
                Project project = new Project();
                project.setName("Projet Agile Demo");
                project.setDescription("Projet de demonstration avec backlog et sprint");
                project.setStartDate(LocalDate.now());
                project.setEndDate(LocalDate.now().plusMonths(3));
                project.setStatus(ProjectStatus.ACTIVE);
                project.setOrganization(defaultOrganization);
                defaultProject = projectRepository.save(project);
            } else {
                defaultProject = projectRepository.findAll().stream().findFirst().orElse(null);
            }

            Team defaultTeam;
            if (teamRepository.count() == 0) {
                Team team = new Team();
                team.setName("Equipe Dev");
                team.setDescription("Equipe de developpement de demonstration");
                team.setOrganization(defaultOrganization);
                defaultTeam = teamRepository.save(team);
            } else {
                defaultTeam = teamRepository.findAll().stream().findFirst().orElse(null);
            }

            // Team members
            User poUser = userRepository.findByEmail("po@gmail.com");
            User devUser = userRepository.findByEmail("dev@gmail.com");
            User smUser = userRepository.findByEmail("sm@gmail.com");
            if (poUser == null) poUser = userRepository.findAll().stream().findFirst().orElse(null);
            if (devUser == null) devUser = poUser;
            if (smUser == null) smUser = poUser;

            if (defaultTeam != null && teamMemberRepository.count() == 0) {
                for (User u : new User[]{poUser, devUser, smUser}) {
                    if (u == null) continue;
                    TeamMember tm = new TeamMember();
                    tm.setTeam(defaultTeam);
                    tm.setUser(u);
                    teamMemberRepository.save(tm);
                }
            }

            if (defaultProject != null && projectMemberRepository.count() == 0) {
                addProjectMember(projectMemberRepository, poUser, defaultProject, productOwnerRole);
                addProjectMember(projectMemberRepository, devUser, defaultProject, developpeurRole);
                addProjectMember(projectMemberRepository, smUser, defaultProject, scrumMasterRole);
            }

            Sprint defaultSprint;
            if (sprintRepository.count() == 0 && defaultProject != null) {
                Sprint sprint = new Sprint();
                sprint.setName("Sprint 1");
                sprint.setGoal("Livrer la premiere version du backlog");
                sprint.setStartDate(LocalDate.now());
                sprint.setEndDate(LocalDate.now().plusWeeks(2));
                sprint.setStatus(SprintStatus.ACTIVE);
                sprint.setProject(defaultProject);
                defaultSprint = sprintRepository.save(sprint);
            } else {
                defaultSprint = sprintRepository.findAll().stream().findFirst().orElse(null);
            }

            ProductBacklogItem defaultBacklogItem;
            if (productBacklogItemRepository.count() == 0 && defaultProject != null) {
                ProductBacklogItem item = new ProductBacklogItem();
                item.setTitle("En tant qu'utilisateur, je peux me connecter");
                item.setDescription("Fonctionnalite de connexion a la plateforme");
                item.setType(BacklogItemType.USER_STORY);
                item.setStatus(BacklogItemStatus.READY);
                item.setPriority(1);
                item.setStoryPoints(5);
                item.setProject(defaultProject);
                item.setCreatedBy(poUser);
                defaultBacklogItem = productBacklogItemRepository.save(item);
            } else {
                defaultBacklogItem = productBacklogItemRepository.findAll().stream().findFirst().orElse(null);
            }

            SprintBacklogItem defaultSprintBacklogItem = null;
            if (sprintBacklogItemRepository.count() == 0 && defaultSprint != null && defaultBacklogItem != null) {
                SprintBacklogItem sbi = new SprintBacklogItem();
                sbi.setSprint(defaultSprint);
                sbi.setBacklogItem(defaultBacklogItem);
                sbi.setPlannedStoryPoints(defaultBacklogItem.getStoryPoints() == null ? 5 : defaultBacklogItem.getStoryPoints());
                sbi.setNotes("Item planifie pour le sprint");
                defaultSprintBacklogItem = sprintBacklogItemRepository.save(sbi);
            } else {
                defaultSprintBacklogItem = sprintBacklogItemRepository.findAll().stream().findFirst().orElse(null);
            }

            if (taskRepository.count() == 0 && defaultSprintBacklogItem != null) {
                Task task = new Task();
                task.setTitle("Implementer l'ecran de connexion");
                task.setDescription("Developper le formulaire de login");
                task.setStatus(TaskStatus.TODO);
                task.setPriority(TaskPriority.MEDIUM);
                task.setDueDate(LocalDate.now().plusWeeks(1));
                task.setSprintBacklogItem(defaultSprintBacklogItem);
                task.setAssignedTo(devUser);
                task.setCreatedBy(poUser);
                taskRepository.save(task);
            }
        };
    }

    private void addProjectMember(ProjectMemberRepository repo, User user, Project project, Role role) {
        if (user == null || project == null || role == null) return;
        ProjectMember pm = new ProjectMember();
        pm.setUser(user);
        pm.setProject(project);
        pm.setRole(role);
        repo.save(pm);
    }

    private void createUserIfNotFound(
            UserRepository userRepository,
            String firstname,
            String lastname,
            String email,
            String encodedPassword,
            Set<Role> roles,
            Organization organization
    ) {
        if (userRepository.findByEmail(email) == null) {
            User user = User.builder()
                    .firstname(firstname)
                    .lastname(lastname)
                    .email(email)
                    .password(encodedPassword)
                    .roles(new HashSet<>(roles))
                    .organization(organization)
                    .build();
            userRepository.save(user);
            System.out.println("Utilisateur cree : " + email + " | Roles : " + roles.stream().map(r -> r.getRole().name()).toList());
        } else {
            System.out.println("Utilisateur existant deja : " + email);
        }
    }
}
