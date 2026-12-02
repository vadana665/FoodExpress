package com.tastytreat.express.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class OrderStatusUpdateRequest {

    @NotBlank(message = "status is required")
    private String status; // PENDING, PREPARING, OUT_FOR_DELIVERY, DELIVERED
}
