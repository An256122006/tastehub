package org.example.userservice.security;

import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;

import org.example.userservice.exception.NotFoundException;
import lombok.RequiredArgsConstructor;
import org.example.userservice.model.entity.Roles;
import org.example.userservice.model.entity.UserRoles;
import org.example.userservice.model.entity.Users;
import org.example.userservice.repository.RolesRepository;
import org.example.userservice.repository.UserRoleRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.crypto.SecretKey;
import java.util.Date;


@Service
@RequiredArgsConstructor
public class JwtService {
    private final UserRoleRepository userRoleRepository;
    private final RolesRepository rolesRepository;

    @Value("${jwt.secret}")
    private String secretKey;
    private SecretKey secretKey(){
        return Keys.hmacShaKeyFor(secretKey.getBytes());
    }
    @Transactional(readOnly = true)
    public String generateToken(Users user, long expiration, String tokenType){
        Date now=new Date();
        UserRoles userRoles=userRoleRepository.findByUserId(user.getId()).orElseThrow(()-> new NotFoundException("Không tìm thấy vai trò của người dùng"));
        Roles roles=rolesRepository.findById(userRoles.getRoleId()).orElseThrow(()->new NotFoundException("Không tìm thấy vai trò"));
        return Jwts.builder().subject(user.getEmail())
                .claim("role",roles.getName())
                .claim("tokenType",tokenType)
                .issuedAt(now)
                .expiration(new Date(now.getTime()+expiration))
                .signWith(secretKey())
                .compact();
    }
    public boolean validateToken(String token) throws ExpiredJwtException, UnsupportedJwtException, MalformedJwtException, SignatureException, IllegalArgumentException {
        try {
            Jwts.parser().verifyWith(secretKey()).build().parseSignedClaims(token);
            return true;
        }catch (ExpiredJwtException e){
            throw new ExpiredJwtException(null, null, "Token đã hết hạn");
        }catch (UnsupportedJwtException e){
            throw new UnsupportedJwtException("Token không được hỗ trợ");
        }catch (MalformedJwtException e){
            throw new MalformedJwtException("Token không đúng định dạng");
        }catch (SignatureException e){
            throw new SignatureException("Chữ ký token không hợp lệ");
        }catch (IllegalArgumentException e){
            throw new IllegalArgumentException("Token null hoặc rỗng");
        }
    }
    public String extractEmail(String token){
        return Jwts.parser().verifyWith(secretKey()).build().parseSignedClaims(token).getPayload().getSubject();
    }

    public String getTokenType (String token){
        Object tokenType = Jwts.parser()
                .verifyWith(secretKey())
                .build()
                .parseSignedClaims(token)
                .getPayload()
                .get("tokenType");
        return tokenType instanceof String ? (String) tokenType : null;
    }
}

