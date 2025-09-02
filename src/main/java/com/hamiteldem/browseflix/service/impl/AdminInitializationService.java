package com.hamiteldem.browseflix.service.impl;

import com.hamiteldem.browseflix.entity.Role;
import com.hamiteldem.browseflix.entity.User;
import com.hamiteldem.browseflix.entity.UserRole;
import com.hamiteldem.browseflix.entity.UserRoleId;
import com.hamiteldem.browseflix.repository.RoleRepository;
import com.hamiteldem.browseflix.repository.UserRepository;
import com.hamiteldem.browseflix.repository.UserRoleRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
@Order(2) // Run after RoleInitializationService
public class AdminInitializationService implements CommandLineRunner {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final UserRoleRepository userRoleRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        createAdminUserIfNotExists();
    }

    private void createAdminUserIfNotExists() {
        // Check if any admin users exist
        Role adminRole = roleRepository.findByName("ADMIN")
                .orElseThrow(() -> new RuntimeException("ADMIN role not found. Make sure RoleInitializationService runs first."));

        // Use findByRole to check if any admin users exist
        boolean adminExists = !userRoleRepository.findByRole(adminRole).isEmpty();

        if (!adminExists) {
            // Create default admin user
            User adminUser = User.builder()
                    .username("admin")
                    .email("admin@browseflix.com")
                    .password(passwordEncoder.encode("admin123")) // Default password - should be changed
                    .firstName("Admin")
                    .lastName("User")
                    .build();

            userRepository.save(adminUser);

            // Assign admin role
            UserRoleId userRoleId = UserRoleId.builder()
                    .userId(adminUser.getId())
                    .roleId(adminRole.getId())
                    .build();

            UserRole userRole = UserRole.builder()
                    .id(userRoleId)
                    .user(adminUser)
                    .role(adminRole)
                    .build();

            userRoleRepository.save(userRole);

            log.info("Created default admin user: username=admin, email=admin@browseflix.com, password=admin123");
            log.warn("SECURITY WARNING: Please change the default admin password immediately!");
        } else {
            log.debug("Admin user already exists");
        }
    }
}