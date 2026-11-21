package com.bassim.agilflowplatforme.services;

import com.bassim.agilflowplatforme.dto.role.RoleResponse;
import com.bassim.agilflowplatforme.mappers.RoleMapper;
import com.bassim.agilflowplatforme.repositories.RoleRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional(readOnly = true)
public class RoleService {

    private final RoleRepository roleRepository;

    public RoleService(RoleRepository roleRepository) {
        this.roleRepository = roleRepository;
    }

    public List<RoleResponse> findAll() {
        return roleRepository.findAll().stream()
                .map(RoleMapper::toResponse)
                .toList();
    }
}
