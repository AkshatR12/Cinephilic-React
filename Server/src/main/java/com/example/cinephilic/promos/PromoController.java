package com.example.cinephilic.promos;

import com.example.cinephilic.common.ApiResponse;
import com.example.cinephilic.promos.PromoDtos.*;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class PromoController {

    private final PromoService promoService;

    @PostMapping("/promos/validate")
    public ResponseEntity<ApiResponse<PromoValidateResponse>> validate(@Valid @RequestBody PromoValidateRequest request) {
        PromoValidateResponse res = promoService.validatePromo(request);
        return ResponseEntity.ok(ApiResponse.ok(res.message(), res));
    }

    @GetMapping("/admin/promos")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<PromoCode>>> getAll() {
        return ResponseEntity.ok(ApiResponse.ok("Promo codes fetched", promoService.getAllPromos()));
    }

    @PostMapping("/admin/promos")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<PromoCode>> create(@Valid @RequestBody PromoUpsertRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Promo code created", promoService.createPromo(request)));
    }

    @PutMapping("/admin/promos/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<PromoCode>> update(@PathVariable Long id, @Valid @RequestBody PromoUpsertRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Promo code updated", promoService.updatePromo(id, request)));
    }

    @DeleteMapping("/admin/promos/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        promoService.deletePromo(id);
        return ResponseEntity.ok(ApiResponse.ok("Promo code deleted", null));
    }
}
