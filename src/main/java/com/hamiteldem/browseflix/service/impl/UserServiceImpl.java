package com.hamiteldem.browseflix.service.impl;

import com.hamiteldem.browseflix.dto.UserDto;
import com.hamiteldem.browseflix.entity.User;
import com.hamiteldem.browseflix.entity.UserRole;
import com.hamiteldem.browseflix.entity.UserRoleId;
import com.hamiteldem.browseflix.entity.Role;
import com.hamiteldem.browseflix.mapper.UserMapper;
import com.hamiteldem.browseflix.repository.UserRepository;
import com.hamiteldem.browseflix.repository.UserRoleRepository;
import com.hamiteldem.browseflix.repository.RoleRepository;
import com.hamiteldem.browseflix.service.SearchableCrudService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class UserServiceImpl implements SearchableCrudService<UserDto, Long> {

    private final UserRepository userRepository;
    private final UserRoleRepository userRoleRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional(readOnly = true)
    public Optional<UserDto> findById(Long id) {
        log.debug("Finding user by id: {}", id);
        return userRepository.findById(id)
                .map(user -> {
                    List<UserRole> userRoles = userRoleRepository.findByUserId(id);
                    return UserMapper.toDtoWithRoles(user, userRoles);
                });
    }

    @Override
    @Transactional(readOnly = true)
    public List<UserDto> findAll() {
        log.debug("Finding all users");
        return userRepository.findAll().stream()
                .map(user -> {
                    List<UserRole> userRoles = userRoleRepository.findByUserId(user.getId());
                    return UserMapper.toDtoWithRoles(user, userRoles);
                })
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public boolean existsById(Long id) {
        log.debug("Checking if user exists by id: {}", id);
        return userRepository.existsById(id);
    }

    @Override
    @Transactional(readOnly = true)
    public long count() {
        log.debug("Counting all users");
        return userRepository.count();
    }

    @Override
    public UserDto create(UserDto userDto) {
        log.debug("Creating new user: {}", userDto.getUsername());
        
        if (userRepository.existsByUsername(userDto.getUsername())) {
            throw new IllegalArgumentException("Username already exists: " + userDto.getUsername());
        }
        
        if (userRepository.existsByEmail(userDto.getEmail())) {
            throw new IllegalArgumentException("Email already exists: " + userDto.getEmail());
        }

        User user = UserMapper.toEntity(userDto);
        
        // Encode password
        if (userDto.getPassword() != null && !userDto.getPassword().isEmpty()) {
            user.setPassword(passwordEncoder.encode(userDto.getPassword()));
        } else {
            throw new IllegalArgumentException("Password is required");
        }
        
        user.setCreatedAt(Instant.now());
        user.setUpdatedAt(Instant.now());
        
        if (user.getEnabled() == null) {
            user.setEnabled(true);
        }

        User savedUser = userRepository.save(user);
        log.debug("Created user with id: {}", savedUser.getId());
        
        // Assign role to the user
        String roleName = userDto.getRole() != null ? userDto.getRole() : "USER";
        // Strip ROLE_ prefix if present to match database storage format
        if (roleName.startsWith("ROLE_")) {
            roleName = roleName.substring(5);
        }

        final String finalRoleName = roleName;

        Role role = roleRepository.findByName(roleName)
                .orElseThrow(() -> new IllegalArgumentException("Role not found: " + finalRoleName));
        
        UserRoleId userRoleId = UserRoleId.builder()
                .userId(savedUser.getId())
                .roleId(role.getId())
                .build();
                
        UserRole userRole = UserRole.builder()
                .id(userRoleId)
                .user(savedUser)
                .role(role)
                .build();
                
        userRoleRepository.save(userRole);
        log.debug("Assigned role {} to user {}", roleName, savedUser.getUsername());
        
        // Return the user with roles included
        List<UserRole> userRoles = userRoleRepository.findByUserId(savedUser.getId());
        return UserMapper.toDtoWithRoles(savedUser, userRoles);
    }

    @Override
    public Optional<UserDto> update(Long id, UserDto userDto) {
        log.debug("Updating user with id: {}", id);
        
        return userRepository.findById(id)
                .map(existingUser -> {
                    if (!existingUser.getUsername().equals(userDto.getUsername()) && 
                        userRepository.existsByUsername(userDto.getUsername())) {
                        throw new IllegalArgumentException("Username already exists: " + userDto.getUsername());
                    }
                    
                    if (!existingUser.getEmail().equals(userDto.getEmail()) && 
                        userRepository.existsByEmail(userDto.getEmail())) {
                        throw new IllegalArgumentException("Email already exists: " + userDto.getEmail());
                    }

                    existingUser.setUsername(userDto.getUsername());
                    existingUser.setEmail(userDto.getEmail());
                    existingUser.setFirstName(userDto.getFirstName());
                    existingUser.setLastName(userDto.getLastName());
                    existingUser.setEnabled(userDto.getEnabled());
                    
                    // Update password only if provided
                    if (userDto.getPassword() != null && !userDto.getPassword().isEmpty()) {
                        existingUser.setPassword(passwordEncoder.encode(userDto.getPassword()));
                    }
                    
                    existingUser.setUpdatedAt(Instant.now());

                    User savedUser = userRepository.save(existingUser);
                    log.debug("Updated user with id: {}", savedUser.getId());
                    
                    // Update role if provided
                    if (userDto.getRole() != null && !userDto.getRole().isEmpty()) {
                        Role role = roleRepository.findByName(userDto.getRole())
                                .orElseThrow(() -> new IllegalArgumentException("Role not found: " + userDto.getRole()));
                        
                        // Remove existing roles for this user
                        userRoleRepository.deleteByUser(savedUser);
                        
                        // Create new role relationship
                        UserRoleId userRoleId = UserRoleId.builder()
                                .userId(savedUser.getId())
                                .roleId(role.getId())
                                .build();
                                
                        UserRole userRole = UserRole.builder()
                                .id(userRoleId)
                                .user(savedUser)
                                .role(role)
                                .build();
                                
                        userRoleRepository.save(userRole);
                        log.debug("Updated role for user {} to {}", savedUser.getUsername(), userDto.getRole());
                    }
                    
                    // Return the user with roles included
                    List<UserRole> userRoles = userRoleRepository.findByUserId(savedUser.getId());
                    return UserMapper.toDtoWithRoles(savedUser, userRoles);
                });
    }

    @Override
    public boolean deleteById(Long id) {
        log.debug("Deleting user with id: {}", id);
        
        if (userRepository.existsById(id)) {
            userRepository.deleteById(id);
            log.debug("Deleted user with id: {}", id);
            return true;
        }
        
        log.debug("User with id {} not found for deletion", id);
        return false;
    }

    @Override
    public void deleteAll() {
        log.debug("Deleting all users");
        userRepository.deleteAll();
    }

    @Override
    @Transactional(readOnly = true)
    public List<UserDto> findByName(String name) {
        log.debug("Finding users by name containing: {}", name);
        return userRepository.findByUsernameContainingIgnoreCaseOrEmailContainingIgnoreCase(name, name, Pageable.unpaged())
                .getContent().stream()
                .map(UserMapper::toDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public Page<UserDto> findAll(Pageable pageable) {
        log.debug("Finding users with pagination: {}", pageable);
        return userRepository.findAll(pageable)
                .map(UserMapper::toDto);
    }

    @Transactional(readOnly = true)
    public Optional<UserDto> findByUsername(String username) {
        log.debug("Finding user by username: {}", username);
        return userRepository.findByUsername(username)
                .map(UserMapper::toDto);
    }

    @Transactional(readOnly = true)
    public Optional<UserDto> findByEmail(String email) {
        log.debug("Finding user by email: {}", email);
        return userRepository.findByEmail(email)
                .map(UserMapper::toDto);
    }

    @Transactional(readOnly = true)
    public Page<UserDto> findEnabledUsers(Boolean enabled, Pageable pageable) {
        log.debug("Finding users by enabled status: {}", enabled);
        return userRepository.findByEnabled(enabled, pageable)
                .map(UserMapper::toDto);
    }

    /**
     * Updates user role
     */
    public Optional<UserDto> updateUserRole(Long userId, String roleName) {
        log.debug("Updating user role for user id: {} to role: {}", userId, roleName);
        
        // Strip ROLE_ prefix if present to match database storage format
        final String finalRoleName = roleName.startsWith("ROLE_") ? roleName.substring(5) : roleName;
        
        return userRepository.findById(userId)
                .map(user -> {
                    Role newRole = roleRepository.findByName(finalRoleName)
                            .orElseThrow(() -> new IllegalArgumentException("Role not found: " + finalRoleName));
                    
                    // Remove existing roles for this user
                    userRoleRepository.deleteByUser(user);
                    
                    // Create new role relationship
                    UserRoleId userRoleId = UserRoleId.builder()
                            .userId(userId)
                            .roleId(newRole.getId())
                            .build();
                            
                    UserRole userRole = UserRole.builder()
                            .id(userRoleId)
                            .user(user)
                            .role(newRole)
                            .build();
                            
                    userRoleRepository.save(userRole);
                    
                    user.setUpdatedAt(Instant.now());
                    User savedUser = userRepository.save(user);
                    
                    log.debug("Updated user role for user id: {} to role: {}", userId, roleName);
                    List<UserRole> updatedUserRoles = userRoleRepository.findByUserId(userId);
                    return UserMapper.toDtoWithRoles(savedUser, updatedUserRoles);
                });
    }

    /**
     * Updates user status (active/banned)
     */
    public Optional<UserDto> updateUserStatus(Long userId, Boolean active) {
        log.debug("Updating user status for user id: {} to active: {}", userId, active);
        
        return userRepository.findById(userId)
                .map(user -> {
                    user.setEnabled(active);
                    user.setUpdatedAt(Instant.now());
                    
                    User savedUser = userRepository.save(user);
                    
                    log.debug("Updated user status for user id: {} to active: {}", userId, active);
                    List<UserRole> userRoles = userRoleRepository.findByUserId(userId);
                    return UserMapper.toDtoWithRoles(savedUser, userRoles);
                });
    }
}