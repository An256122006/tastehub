package org.example.userservice.security.principal;

import org.example.userservice.exception.NotFoundException;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.example.userservice.model.entity.Roles;
import org.example.userservice.model.entity.UserRoles;
import org.example.userservice.model.entity.Users;
import org.example.userservice.repository.RolesRepository;
import org.example.userservice.repository.UserRepository;
import org.example.userservice.repository.UserRoleRepository;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collection;
import java.util.List;

@Service
@RequiredArgsConstructor
@Data
public class UserServiceDetails {
    private final UserRepository userRepository;
    private final RolesRepository rolesRepository;
    private final UserRoleRepository userRoleRepository;
    @Transactional(readOnly = true)
    public UserDetails loadUserByEmail(String email) throws NotFoundException {
        Users users = userRepository.findByEmail(email).orElseThrow(()-> new NotFoundException("email NotFound"));
        UserRoles userRoles=userRoleRepository.findByUserId(users.getId()).orElseThrow(()-> new NotFoundException("user Role NotFound"));
        Roles roles=rolesRepository.findById(userRoles.getRoleId()).orElseThrow(()->new NotFoundException("Role NotFound"));
        Collection<GrantedAuthority > authorities= List.of(new SimpleGrantedAuthority("ROLE"+roles.getName()));
        return UserPrincipal.builder().users(users).authorities(authorities).build();
    }
}
