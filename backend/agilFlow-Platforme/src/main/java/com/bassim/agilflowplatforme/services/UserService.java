package com.bassim.agilflowplatforme.services;

import com.bassim.agilflowplatforme.dto.user.CreateUserRequest;
import com.bassim.agilflowplatforme.dto.user.UpdateUserRequest;
import com.bassim.agilflowplatforme.dto.user.UpdateProfileRequest;
import com.bassim.agilflowplatforme.dto.user.ChangePasswordRequest;
import com.bassim.agilflowplatforme.dto.user.UserResponse;
import com.bassim.agilflowplatforme.entities.Organization;
import com.bassim.agilflowplatforme.entities.Role;
import com.bassim.agilflowplatforme.entities.User;
import com.bassim.agilflowplatforme.enums.RoleName;
import com.bassim.agilflowplatforme.exception.ResourceNotFoundException;
import com.bassim.agilflowplatforme.mappers.UserMapper;
import com.bassim.agilflowplatforme.repositories.OrganizationRepository;
import com.bassim.agilflowplatforme.repositories.RoleRepository;
import com.bassim.agilflowplatforme.repositories.UserRepository;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;

@Service
@Transactional
public class UserService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final OrganizationRepository organizationRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(UserRepository userRepository, RoleRepository roleRepository,
                       OrganizationRepository organizationRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.organizationRepository = organizationRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public User addUser(User user) {
        return userRepository.save(user);
    }

    public Role addNewRole(Role role) {
        return roleRepository.save(role);
    }

    public void AddRoleToUser(String email, RoleName roleName) {
        User user = userRepository.findByEmail(email);
        Role role = roleRepository.findByRole(roleName);
        if (user != null && role != null) {
            user.getRoles().add(role);
        }
    }

    public User LoadUserByUSerName(String userName) throws UsernameNotFoundException {
        return userRepository.findByFirstname(userName);
    }

    public User LoadUserByEmail(String email) {
        return userRepository.findByEmail(email);
    }

    public User getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || authentication.getName() == null) {
            return null;
        }
        return userRepository.findByEmail(authentication.getName());
    }

    public UserResponse getCurrentUserResponse() {
        User user = getCurrentUser();
        if (user == null) {
            throw new ResourceNotFoundException("Current user not found");
        }
        return UserMapper.toResponse(user);
    }

    public List<UserResponse> findAll() {
        User currentUser = getCurrentUser();
        boolean adminSys = currentUser != null && currentUser.getRoles().stream().anyMatch(r -> r.getRole() == RoleName.ADMIN_SYS);
        return userRepository.findAll().stream()
                .filter(u -> adminSys || (currentUser != null && currentUser.getOrganization() != null && u.getOrganization() != null && currentUser.getOrganization().getId().equals(u.getOrganization().getId())))
                .map(UserMapper::toResponse)
                .toList();
    }

    public UserResponse findById(String id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));
        User currentUser = getCurrentUser();
        boolean adminSys = currentUser != null && currentUser.getRoles().stream().anyMatch(r -> r.getRole() == RoleName.ADMIN_SYS);
        if (!adminSys && currentUser != null && currentUser.getOrganization() != null && user.getOrganization() != null && !currentUser.getOrganization().getId().equals(user.getOrganization().getId())) {
            throw new ResourceNotFoundException("User not found with id: " + id);
        }
        return UserMapper.toResponse(user);
    }

    public UserResponse create(CreateUserRequest request) {
        User user = UserMapper.toEntity(request);
        user.setPassword(passwordEncoder.encode(request.password()));
        User currentUser = getCurrentUser();
        boolean adminSys = currentUser != null && currentUser.getRoles().stream().anyMatch(r -> r.getRole() == RoleName.ADMIN_SYS);
        if (!adminSys && currentUser != null && currentUser.getOrganization() != null) {
            user.setOrganization(currentUser.getOrganization());
        } else if (request.organizationId() != null) {
            Organization organization = organizationRepository.findById(request.organizationId()).orElse(null);
            user.setOrganization(organization);
        } else if (currentUser != null && currentUser.getOrganization() != null) {
            user.setOrganization(currentUser.getOrganization());
        } else {
            organizationRepository.findAll().stream().findFirst().ifPresent(user::setOrganization);
        }
        Set<Role> roles = new HashSet<>();
        if (request.roleIds() != null) {
            for (String roleId : request.roleIds()) {
                Role r = roleRepository.findById(roleId).orElse(null);
                if (r != null) roles.add(r);
            }
        }
        user.setRoles(roles);
        return UserMapper.toResponse(userRepository.save(user));
    }

    public UserResponse update(String id, UpdateUserRequest request) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));
        UserMapper.updateEntity(user, request);
        if (request.organizationId() != null) {
            Organization organization = organizationRepository.findById(request.organizationId()).orElse(null);
            user.setOrganization(organization);
        }
        if (request.roleIds() != null) {
            Set<Role> roles = new HashSet<>();
            for (String roleId : request.roleIds()) {
                Role r = roleRepository.findById(roleId).orElse(null);
                if (r != null) roles.add(r);
            }
            user.setRoles(roles);
        }
        return UserMapper.toResponse(userRepository.save(user));
    }

    public UserResponse updateProfile(String id, UpdateProfileRequest request) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));
        User currentUser = getCurrentUser();
        boolean adminSys = currentUser != null && currentUser.getRoles().stream().anyMatch(r -> r.getRole() == RoleName.ADMIN_SYS);
        boolean adminOrg = currentUser != null && currentUser.getRoles().stream().anyMatch(r -> r.getRole() == RoleName.ADMIN_ORGANISATION);
        boolean isSelf = currentUser != null && currentUser.getUser_id().equals(id);
        if (!adminSys && !adminOrg && !isSelf) {
            throw new ResourceNotFoundException("User not found with id: " + id);
        }
        // admin org cannot edit users outside org
        if (adminOrg && !adminSys && !isSelf && currentUser.getOrganization() != null && user.getOrganization() != null
                && !currentUser.getOrganization().getId().equals(user.getOrganization().getId())) {
            throw new ResourceNotFoundException("User not found with id: " + id);
        }
        user.setFirstname(request.firstname());
        user.setLastname(request.lastname());
        user.setEmail(request.email());
        if (request.profilePhoto() != null) {
            user.setProfilePhoto(request.profilePhoto());
        }
        return UserMapper.toResponse(userRepository.save(user));
    }

    public void changePassword(String id, ChangePasswordRequest request) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));
        User currentUser = getCurrentUser();
        boolean adminSys = currentUser != null && currentUser.getRoles().stream().anyMatch(r -> r.getRole() == RoleName.ADMIN_SYS);
        boolean adminOrg = currentUser != null && currentUser.getRoles().stream().anyMatch(r -> r.getRole() == RoleName.ADMIN_ORGANISATION);
        boolean isSelf = currentUser != null && currentUser.getUser_id().equals(id);
        boolean adminOverride = (adminSys || adminOrg) && !isSelf;

        if (!adminSys && !adminOrg && !isSelf) {
            throw new ResourceNotFoundException("User not found with id: " + id);
        }
        if (adminOrg && !adminSys && !isSelf && currentUser.getOrganization() != null && user.getOrganization() != null
                && !currentUser.getOrganization().getId().equals(user.getOrganization().getId())) {
            throw new ResourceNotFoundException("User not found with id: " + id);
        }

        if (!adminOverride) {
            if (request.oldPassword() == null || !passwordEncoder.matches(request.oldPassword(), user.getPassword())) {
                throw new IllegalArgumentException("Ancien mot de passe incorrect.");
            }
        }
        user.setPassword(passwordEncoder.encode(request.newPassword()));
        userRepository.save(user);
    }

    public void deleteById(String id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));

        userRepository.delete(user);
    }
}