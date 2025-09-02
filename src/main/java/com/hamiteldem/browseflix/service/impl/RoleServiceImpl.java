package com.hamiteldem.browseflix.service.impl;

import com.hamiteldem.browseflix.dto.RoleDto;
import com.hamiteldem.browseflix.entity.Role;
import com.hamiteldem.browseflix.mapper.RoleMapper;
import com.hamiteldem.browseflix.repository.RoleRepository;
import com.hamiteldem.browseflix.service.CrudService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class RoleServiceImpl implements CrudService<RoleDto, Long> {

    private final RoleRepository roleRepository;

    @Override
    @Transactional(readOnly = true)
    public Optional<RoleDto> findById(Long id) {
        log.debug("Finding role by id: {}", id);
        return roleRepository.findById(id)
                .map(RoleMapper::toDto);
    }

    @Override
    @Transactional(readOnly = true)
    public List<RoleDto> findAll() {
        log.debug("Finding all roles");
        return roleRepository.findAll().stream()
                .map(RoleMapper::toDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public boolean existsById(Long id) {
        log.debug("Checking if role exists by id: {}", id);
        return roleRepository.existsById(id);
    }

    @Override
    @Transactional(readOnly = true)
    public long count() {
        log.debug("Counting all roles");
        return roleRepository.count();
    }

    @Override
    public RoleDto create(RoleDto roleDto) {
        log.debug("Creating new role: {}", roleDto.getName());
        
        if (roleRepository.existsByName(roleDto.getName())) {
            throw new IllegalArgumentException("Role already exists with name: " + roleDto.getName());
        }

        Role role = RoleMapper.toEntity(roleDto);
        Role savedRole = roleRepository.save(role);
        log.debug("Created role with id: {}", savedRole.getId());
        
        return RoleMapper.toDto(savedRole);
    }

    @Override
    public Optional<RoleDto> update(Long id, RoleDto roleDto) {
        log.debug("Updating role with id: {}", id);
        
        return roleRepository.findById(id)
                .map(existingRole -> {
                    if (!existingRole.getName().equals(roleDto.getName()) && 
                        roleRepository.existsByName(roleDto.getName())) {
                        throw new IllegalArgumentException("Role already exists with name: " + roleDto.getName());
                    }

                    existingRole.setName(roleDto.getName());
                    existingRole.setDescription(roleDto.getDescription());
                    Role savedRole = roleRepository.save(existingRole);
                    log.debug("Updated role with id: {}", savedRole.getId());
                    
                    return RoleMapper.toDto(savedRole);
                });
    }

    @Override
    public boolean deleteById(Long id) {
        log.debug("Deleting role with id: {}", id);
        
        if (roleRepository.existsById(id)) {
            roleRepository.deleteById(id);
            log.debug("Deleted role with id: {}", id);
            return true;
        }
        
        log.debug("Role with id {} not found for deletion", id);
        return false;
    }

    @Override
    public void deleteAll() {
        log.debug("Deleting all roles");
        roleRepository.deleteAll();
    }

    @Transactional(readOnly = true)
    public Optional<RoleDto> findByName(String name) {
        log.debug("Finding role by name: {}", name);
        return roleRepository.findByName(name)
                .map(RoleMapper::toDto);
    }

    @Transactional(readOnly = true)
    public boolean existsByName(String name) {
        log.debug("Checking if role exists by name: {}", name);
        return roleRepository.existsByName(name);
    }
}