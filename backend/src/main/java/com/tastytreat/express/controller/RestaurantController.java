package com.tastytreat.express.controller;

import com.tastytreat.express.dto.MenuItemRequest;
import com.tastytreat.express.entity.MenuItem;
import com.tastytreat.express.entity.Restaurant;
import com.tastytreat.express.entity.User;
import com.tastytreat.express.repository.MenuItemRepository;
import com.tastytreat.express.repository.RestaurantRepository;
import com.tastytreat.express.repository.UserRepository;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/restaurants")
@RequiredArgsConstructor
public class RestaurantController {

    private final RestaurantRepository restaurantRepository;
    private final MenuItemRepository menuItemRepository;
    private final UserRepository userRepository;

    // ---- Public: list all restaurants ----
    @GetMapping
    public ResponseEntity<List<Restaurant>> getAllRestaurants() {
        return ResponseEntity.ok(restaurantRepository.findAll());
    }

    // ---- Public: get a single restaurant ----
    @GetMapping("/{id}")
    public ResponseEntity<Restaurant> getRestaurant(@PathVariable Long id) {
        Restaurant restaurant = restaurantRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Restaurant not found"));
        return ResponseEntity.ok(restaurant);
    }

    // ---- Public: get menu items for a restaurant ----
    @GetMapping("/{id}/menu")
    public ResponseEntity<List<MenuItem>> getMenu(@PathVariable Long id) {
        if (!restaurantRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Restaurant not found");
        }
        return ResponseEntity.ok(menuItemRepository.findByRestaurantId(id));
    }

    // ---- Owner: get my own restaurant (with menu) ----
    @GetMapping("/my")
    public ResponseEntity<Restaurant> getMyRestaurant(Authentication authentication) {
        User owner = currentUser(authentication);
        Restaurant restaurant = restaurantRepository.findByOwnerId(owner.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "No restaurant found for this owner"));
        return ResponseEntity.ok(restaurant);
    }

    // ---- Owner: create a menu item for their restaurant ----
    @PostMapping("/{id}/menu")
    public ResponseEntity<MenuItem> createMenuItem(
            @PathVariable Long id,
            @Valid @RequestBody MenuItemRequest request,
            Authentication authentication
    ) {
        Restaurant restaurant = restaurantRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Restaurant not found"));

        assertOwnsRestaurant(authentication, restaurant);

        MenuItem item = new MenuItem();
        item.setRestaurant(restaurant);
        item.setName(request.getName());
        item.setDescription(request.getDescription());
        item.setCategory(request.getCategory());
        item.setPrice(request.getPrice());
        item.setAvailable(request.getAvailable() == null ? Boolean.TRUE : request.getAvailable());

        MenuItem saved = menuItemRepository.save(item);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    // ---- Owner: update a menu item (must belong to their restaurant) ----
    @PutMapping("/menu/{itemId}")
    public ResponseEntity<MenuItem> updateMenuItem(
            @PathVariable Long itemId,
            @Valid @RequestBody MenuItemRequest request,
            Authentication authentication
    ) {
        MenuItem item = menuItemRepository.findById(itemId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Menu item not found"));

        assertOwnsRestaurant(authentication, item.getRestaurant());

        item.setName(request.getName());
        item.setDescription(request.getDescription());
        item.setCategory(request.getCategory());
        item.setPrice(request.getPrice());
        if (request.getAvailable() != null) {
            item.setAvailable(request.getAvailable());
        }

        MenuItem saved = menuItemRepository.save(item);
        return ResponseEntity.ok(saved);
    }

    // ---- Owner: delete a menu item ----
    @DeleteMapping("/menu/{itemId}")
    public ResponseEntity<Void> deleteMenuItem(@PathVariable Long itemId, Authentication authentication) {
        MenuItem item = menuItemRepository.findById(itemId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Menu item not found"));

        assertOwnsRestaurant(authentication, item.getRestaurant());

        menuItemRepository.delete(item);
        return ResponseEntity.noContent().build();
    }

    // ---- Helpers ----
    private User currentUser(Authentication authentication) {
        String email = authentication.getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not found"));
    }

    private void assertOwnsRestaurant(Authentication authentication, Restaurant restaurant) {
        User currentUser = currentUser(authentication);
        if (!restaurant.getOwner().getId().equals(currentUser.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You do not manage this restaurant");
        }
    }
}
