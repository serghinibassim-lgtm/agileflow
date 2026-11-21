package com.bassim.agilflowplatforme.web;

import com.bassim.agilflowplatforme.dto.user.CreateUserRequest;
import com.bassim.agilflowplatforme.dto.user.UpdateUserRequest;
import com.bassim.agilflowplatforme.dto.user.UserResponse;
import com.bassim.agilflowplatforme.services.UserService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/")
    public String home() {
        return "Bienvenue sur l'API AgileFlow ! L'application fonctionne correctement.";
    }

    @GetMapping("/users")
    public List<UserResponse> displayUsers() {
        return userService.findAll();
    }

    @GetMapping("/users/{id}")
    public UserResponse getUser(@PathVariable String id) {
        return userService.findById(id);
    }

    @PostMapping("/users")
    public UserResponse createUser(@Valid @RequestBody CreateUserRequest request) {
        return userService.create(request);
    }

    @PutMapping("/users/{id}")
    public UserResponse updateUser(@PathVariable String id, @Valid @RequestBody UpdateUserRequest request) {
        return userService.update(id, request);
    }

    @DeleteMapping("/users/{id}")
    public void deleteUser(@PathVariable String id) {
        userService.deleteById(id);
    }
/*
    @GetMapping("/admin_sys")
    @org.springframework.security.access.prepost.PreAuthorize("hasRole('ADMIN_SYS')")
    public String helloadmin() {
        return "hello admin system (accès réservé à ADMIN_SYS)";
    }

    @GetMapping("/devlopper")
    @org.springframework.security.access.prepost.PreAuthorize("hasRole('DEVELOPPER')")
    public String hellodevloper() {
        return "hello devlopper (accès réservé à DEVELOPPER)";
    }

    @GetMapping("/scrumMaster")
    @org.springframework.security.access.prepost.PreAuthorize("hasRole('SCRUM_MASTER')")
    public String helloScrumMaster() {
        return "hello scrum master (accès réservé à SCRUM_MASTER)";
    }

    @GetMapping("/adminOrganisation")
    @org.springframework.security.access.prepost.PreAuthorize("hasRole('ADMIN_ORGANISATION')")
    public String helloadminOrganisation() {
        return "hello admin Organisation (accès réservé à ADMIN_ORGANISATION)";
    }

    @GetMapping("/productOwner")
    @org.springframework.security.access.prepost.PreAuthorize("hasRole('PRODUCT_OWNER')")
    public String helloProductOwner() {
        return "hello Product Owner (accès réservé à PRODUCT_OWNER)";
    }

    @GetMapping("/404")
    public void notfoundtest() {
        throw new com.bassim.agilflowplatforme.exception.ResourceNotFoundException(" cet page n'exit pas  set pour test ");
    }

    @GetMapping("/409")
    public void alreadyexist() {
        throw new com.bassim.agilflowplatforme.exception.ResourceAlreadyExistsException(" cet page n'exit pas  set pour tst des conflit  ");
    }


 */
}