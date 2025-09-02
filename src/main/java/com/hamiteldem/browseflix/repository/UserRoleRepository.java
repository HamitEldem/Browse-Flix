package com.hamiteldem.browseflix.repository;

import com.hamiteldem.browseflix.entity.UserRole;
import com.hamiteldem.browseflix.entity.UserRoleId;
import com.hamiteldem.browseflix.entity.User;
import com.hamiteldem.browseflix.entity.Role;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface UserRoleRepository extends JpaRepository<UserRole, UserRoleId> {
    
    List<UserRole> findByUser(User user);
    
    List<UserRole> findByRole(Role role);
    
    List<UserRole> findByUserId(Long userId);
    
    List<UserRole> findByRoleId(Long roleId);
    
    @Query("SELECT ur.role FROM UserRole ur WHERE ur.user.id = :userId")
    List<Role> findRolesByUserId(@Param("userId") Long userId);
    
    @Query("SELECT ur.user FROM UserRole ur WHERE ur.role.id = :roleId")
    List<User> findUsersByRoleId(@Param("roleId") Long roleId);
    
    @Query("SELECT ur FROM UserRole ur WHERE ur.user.id = :userId AND ur.role.name = :roleName")
    List<UserRole> findByUserIdAndRoleName(@Param("userId") Long userId, @Param("roleName") String roleName);
    
    void deleteByUser(User user);
    
    void deleteByRole(Role role);
    
    void deleteByUserIdAndRoleId(Long userId, Long roleId);
}