package com.bassim.agilflowplatforme.dto.role;

import com.bassim.agilflowplatforme.enums.RoleName;

public record RoleResponse(
        String roleId,
        RoleName role
) {
}
