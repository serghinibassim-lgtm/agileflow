package com.bassim.agilflowplatforme.config;

import com.bassim.agilflowplatforme.entities.Organization;
import com.bassim.agilflowplatforme.entities.Role;
import com.bassim.agilflowplatforme.entities.User;
import com.bassim.agilflowplatforme.enums.RoleName;
import com.bassim.agilflowplatforme.repositories.OrganizationRepository;
import com.bassim.agilflowplatforme.repositories.RoleRepository;
import com.bassim.agilflowplatforme.repositories.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.HashSet;
import java.util.Set;


@Configuration
public class DataInitializer {

 public static final String DEFAULT_PASSWORD = "Password123!";

    @Bean
    public CommandLineRunner initDatabase(
            UserRepository userRepository,
            RoleRepository roleRepository,
            OrganizationRepository organizationRepository,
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


            Organization defaultOrganization = organizationRepository.findAll().stream().findFirst()
                    .orElseGet(() -> {
                        Organization organization = new Organization();
                        organization.setName("AgileFlow Default Organization");
                        organization.setEmail("contact@agileflow.com");
                        return organizationRepository.save(organization);
                    });

            String encodedPassword = passwordEncoder.encode(DEFAULT_PASSWORD);

            createUserIfNotFound(userRepository, "Admin", "System", "admin.sys@agileflow.com", encodedPassword, Set.of(adminSysRole), defaultOrganization);
            createUserIfNotFound(userRepository, "Admin", "Organisation", "admin.org@agileflow.com", encodedPassword, Set.of(adminOrgRole), defaultOrganization);
            createUserIfNotFound(userRepository, "Product", "Owner", "po@agileflow.com", encodedPassword, Set.of(productOwnerRole), defaultOrganization);
            createUserIfNotFound(userRepository, "Scrum", "Master", "sm@agileflow.com", encodedPassword, Set.of(scrumMasterRole), defaultOrganization);
            createUserIfNotFound(userRepository, "Dev", "Junior", "dev@agileflow.com", encodedPassword, Set.of(developpeurRole), defaultOrganization);

            createUserIfNotFound(userRepository, "Lead", "Dev", "lead.dev@agileflow.com", encodedPassword, Set.of(developpeurRole, scrumMasterRole), defaultOrganization);
            createUserIfNotFound(userRepository, "Super", "Admin", "superadmin@agileflow.com", encodedPassword, Set.of(adminSysRole, adminOrgRole), defaultOrganization);


        };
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
            System.out.println("👤 Utilisateur créé : {} | Rôles : {}"+ email + roles.stream().map(r -> r.getRole().name()).toList());
        } else {

            System.out.println("ℹ️ Utilisateur existant déjà : {}"+ email);
        }
    }
}