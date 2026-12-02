package com.tastytreat.express.controller;

import com.tastytreat.express.dto.OrderItemRequest;
import com.tastytreat.express.dto.OrderRequest;
import com.tastytreat.express.dto.OrderStatusUpdateRequest;
import com.tastytreat.express.entity.*;
import com.tastytreat.express.repository.MenuItemRepository;
import com.tastytreat.express.repository.OrderRepository;
import com.tastytreat.express.repository.RestaurantRepository;
import com.tastytreat.express.repository.UserRepository;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
public class OrderController {

    private final OrderRepository orderRepository;
    private final RestaurantRepository restaurantRepository;
    private final MenuItemRepository menuItemRepository;
    private final UserRepository userRepository;

    // ---- Customer: place a new order ----
    @PostMapping
    public ResponseEntity<Order> placeOrder(@Valid @RequestBody OrderRequest request, Authentication authentication) {
        User customer = currentUser(authentication);

        Restaurant restaurant = restaurantRepository.findById(request.getRestaurantId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Restaurant not found"));

        Order order = new Order();
        order.setCustomer(customer);
        order.setRestaurant(restaurant);
        order.setStatus(OrderStatus.PENDING);

        BigDecimal total = BigDecimal.ZERO;

        for (OrderItemRequest itemReq : request.getItems()) {
            MenuItem menuItem = menuItemRepository.findById(itemReq.getMenuItemId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                            "Menu item not found: " + itemReq.getMenuItemId()));

            if (!menuItem.getRestaurant().getId().equals(restaurant.getId())) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "Menu item " + menuItem.getName() + " does not belong to the selected restaurant");
            }
            if (!Boolean.TRUE.equals(menuItem.getAvailable())) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "Menu item " + menuItem.getName() + " is currently unavailable");
            }

            OrderItem orderItem = new OrderItem();
            orderItem.setMenuItem(menuItem);
            orderItem.setItemName(menuItem.getName());
            orderItem.setQuantity(itemReq.getQuantity());
            orderItem.setPrice(menuItem.getPrice());
            order.addItem(orderItem);

            total = total.add(menuItem.getPrice().multiply(BigDecimal.valueOf(itemReq.getQuantity())));
        }

        order.setTotalAmount(total);
        Order saved = orderRepository.save(order);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    // ---- Customer: view own order history ----
    @GetMapping
    public ResponseEntity<List<Order>> getMyOrders(Authentication authentication) {
        User customer = currentUser(authentication);
        return ResponseEntity.ok(orderRepository.findByCustomerIdOrderByCreatedAtDesc(customer.getId()));
    }

    // ---- Owner: view orders placed at their restaurant ----
    @GetMapping("/owner")
    public ResponseEntity<List<Order>> getOrdersForOwner(Authentication authentication) {
        User owner = currentUser(authentication);
        Restaurant restaurant = restaurantRepository.findByOwnerId(owner.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "No restaurant found for this owner"));

        return ResponseEntity.ok(orderRepository.findByRestaurantIdOrderByCreatedAtDesc(restaurant.getId()));
    }

    // ---- Owner: update the status of an order belonging to their restaurant ----
    @PutMapping("/{id}/status")
    public ResponseEntity<Order> updateOrderStatus(
            @PathVariable Long id,
            @Valid @RequestBody OrderStatusUpdateRequest request,
            Authentication authentication
    ) {
        User owner = currentUser(authentication);

        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found"));

        if (!order.getRestaurant().getOwner().getId().equals(owner.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You do not manage this order's restaurant");
        }

        OrderStatus newStatus;
        try {
            newStatus = OrderStatus.valueOf(request.getStatus().trim().toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "status must be one of PENDING, PREPARING, OUT_FOR_DELIVERY, DELIVERED");
        }

        order.setStatus(newStatus);
        Order saved = orderRepository.save(order);
        return ResponseEntity.ok(saved);
    }

    // ---- Helpers ----
    private User currentUser(Authentication authentication) {
        String email = authentication.getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not found"));
    }
}
