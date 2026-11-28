package com.example.cinephilic.promos;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.Instant;

public final class PromoDtos {

    private PromoDtos() {}

    public record PromoValidateRequest(@NotBlank String code, @NotNull @Min(0) Integer subtotal) {}

    public record PromoValidateResponse(boolean valid, String code, Integer discountAmount, String message) {}

    public record PromoUpsertRequest(
            @NotBlank String code,
            @NotNull @Min(1) Integer discountAmount,
            @NotNull @Min(0) Integer minOrderAmount,
            Boolean active,
            Instant expiresAt
    ) {}
}
