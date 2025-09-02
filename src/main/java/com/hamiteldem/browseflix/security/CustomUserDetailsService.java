package com.hamiteldem.browseflix.security;

import com.hamiteldem.browseflix.entity.Role;
import com.hamiteldem.browseflix.entity.User;
import com.hamiteldem.browseflix.repository.UserRepository;
import com.hamiteldem.browseflix.repository.UserRoleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CustomUserDetailsService implements UserDetailsService {

    private final UserRepository userRepository;
    private final UserRoleRepository userRoleRepository;

    @Override
    @Transactional(readOnly = true)
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new UsernameNotFoundException("User not found with username: " + username));

        List<Role> roles = userRoleRepository.findRolesByUserId(user.getId());
        
        return UserPrincipal.create(user, roles);
    }

    @Transactional(readOnly = true)
    public UserDetails loadUserById(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new UsernameNotFoundException("User not found with id: " + id));

        List<Role> roles = userRoleRepository.findRolesByUserId(user.getId());
        
        return UserPrincipal.create(user, roles);
    }
}