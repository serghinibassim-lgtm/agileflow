package com.bassim.agilflowplatforme.services;

import com.bassim.agilflowplatforme.dto.LoginRequest;
import com.bassim.agilflowplatforme.dto.auth.RegisterRequest;
import com.bassim.agilflowplatforme.entities.Organization;
import com.bassim.agilflowplatforme.entities.Role;
import com.bassim.agilflowplatforme.entities.User;
import com.bassim.agilflowplatforme.enums.RoleName;
import com.bassim.agilflowplatforme.exception.ResourceAlreadyExistsException;
import com.bassim.agilflowplatforme.repositories.OrganizationRepository;
import com.bassim.agilflowplatforme.repositories.RoleRepository;
import com.bassim.agilflowplatforme.repositories.UserRepository;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.Set;

@Service
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final UserRepository userRepository;
    private final OrganizationRepository organizationRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;

    public AuthService(AuthenticationManager authenticationManager, JwtService jwtService,
                       UserRepository userRepository, OrganizationRepository organizationRepository,
                       RoleRepository roleRepository, PasswordEncoder passwordEncoder) {
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
        this.userRepository = userRepository;
        this.organizationRepository = organizationRepository;
        this.roleRepository = roleRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public String login(LoginRequest request) {
        Authentication authenticationRequest = new UsernamePasswordAuthenticationToken(request.email(), request.password());
        Authentication authentication = authenticationManager.authenticate(authenticationRequest);
        return jwtService.generateToken(authentication);
    }

    @Transactional
    public String register(RegisterRequest request) {
        if (userRepository.findByEmail(request.email()) != null) {
            throw new ResourceAlreadyExistsException("Un utilisateur existe déjà avec l'email : " + request.email());
        }

        Organization organization = new Organization();
        organization.setName(request.organizationName());
        organization.setDescription(request.organizationDescription());
        organization.setEmail(request.organizationEmail());
        organization.setPhone(request.organizationPhone());
        organization.setAddress(request.organizationAddress());
        organization = organizationRepository.save(organization);

        Role adminOrgRole = roleRepository.findByRole(RoleName.ADMIN_ORGANISATION);
        if (adminOrgRole == null) {
            throw new IllegalStateException("Rôle ADMIN_ORGANISATION introuvable");
        }

        User user = User.builder()
                .firstname(request.firstname())
                .lastname(request.lastname())
                .email(request.email())
                .password(passwordEncoder.encode(request.password()))
                .roles(new HashSet<>(Set.of(adminOrgRole)))
                .organization(organization)
                .build();
        userRepository.save(user);

        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.email(), request.password()));
        return jwtService.generateToken(authentication);
    }
}