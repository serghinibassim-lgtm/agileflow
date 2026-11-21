package com.bassim.agilflowplatforme.mappers;

import com.bassim.agilflowplatforme.dto.role.RoleResponse;
import com.bassim.agilflowplatforme.entities.Role;

public class RoleMapper {

    public static RoleResponse toResponse(Role role) {
        if (role == null) return null;
        return new RoleResponse(role.getRole_id(), role.getRole());
    }
}
