package com.tastytreat.express.controller;

import com.tastytreat.express.dto.AuthRequest;
import com.tastytreat.express.dto.AuthResponse;
import com.tastytreat.express.dto.RegisterRequest;
import com.tastytreat.express.entity.Restaurant;
import com.tastytreat.express.entity.Role;
import com.tastytreat.express.entity.User;
import com.tastytreat.express.repository.RestaurantRepository;
import com.tastytreat.express.repository.UserRepository;
import com.tastytreat.express.security.JwtUtil;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import org.springframework.http.HttpStatus;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final UserRepository userRepository;
    private final RestaurantRepository restaurantRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtUtil jwtUtil;

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email already registered");
        }

        Role role;
        try {
            role = Role.valueOf(request.getRole().trim().toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Role must be CUSTOMER or RESTAURANT_OWNER");
        }

        User user = new User();
        user.setName(request.getName());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(role);
        user = userRepository.save(user);

        Long restaurantId = null;
        if (role == Role.RESTAURANT_OWNER) {
            if (request.getRestaurantName() == null || request.getRestaurantName().isBlank()) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "restaurantName is required for restaurant owners");
            }
            Restaurant restaurant = new Restaurant();
            restaurant.setName(request.getRestaurantName());
            restaurant.setDescription(request.getRestaurantDescription());
            restaurant.setAddress(request.getRestaurantAddress());
            restaurant.setOwner(user);
            restaurant = restaurantRepository.save(restaurant);
            restaurantId = restaurant.getId();
        }

        UserDetails userDetails = org.springframework.security.core.userdetails.User
                .withUsername(user.getEmail())
                .password(user.getPassword())
                .authorities("ROLE_" + user.getRole().name())
                .build();

        String token = jwtUtil.generateToken(userDetails, user.getId(), user.getRole().name());

        return ResponseEntity.ok(new AuthResponse(token, user.getId(), user.getName(), user.getEmail(), user.getRole().name(), restaurantId));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody AuthRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password"));

        Long restaurantId = null;
        if (user.getRole() == Role.RESTAURANT_OWNER) {
            restaurantId = restaurantRepository.findByOwnerId(user.getId())
                    .map(Restaurant::getId)
                    .orElse(null);
        }

        UserDetails userDetails = org.springframework.security.core.userdetails.User
                .withUsername(user.getEmail())
                .password(user.getPassword())
                .authorities("ROLE_" + user.getRole().name())
                .build();

        String token = jwtUtil.generateToken(userDetails, user.getId(), user.getRole().name());

        return ResponseEntity.ok(new AuthResponse(token, user.getId(), user.getName(), user.getEmail(), user.getRole().name(), restaurantId));
    }
}
