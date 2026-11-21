package com.bassim.agilflowplatforme.mappers;

import com.bassim.agilflowplatforme.dto.organization.CreateOrganizationRequest;
import com.bassim.agilflowplatforme.dto.organization.OrganizationResponse;
import com.bassim.agilflowplatforme.dto.organization.UpdateOrganizationRequest;
import com.bassim.agilflowplatforme.entities.Organization;

public class OrganizationMapper {

    public static Organization toEntity(CreateOrganizationRequest request) {
        if (request == null) return null;
        Organization o = new Organization();
        o.setName(request.name());
        o.setDescription(request.description());
        o.setEmail(request.email());
        o.setPhone(request.phone());
        o.setAddress(request.address());
        return o;
    }

    public static void updateEntity(Organization o, UpdateOrganizationRequest request) {
        if (o == null || request == null) return;
        o.setName(request.name());
        o.setDescription(request.description());
        o.setEmail(request.email());
        o.setPhone(request.phone());
        o.setAddress(request.address());
    }

    public static OrganizationResponse toResponse(Organization o) {
        if (o == null) return null;
        return new OrganizationResponse(o.getId(), o.getName(), o.getDescription(), o.getEmail(), o.getPhone(), o.getAddress(), o.getCreatedAt(), o.getUpdatedAt());
    }
}