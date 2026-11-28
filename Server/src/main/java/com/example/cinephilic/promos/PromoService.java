package com.example.cinephilic.promos;

import com.example.cinephilic.common.ConflictException;
import com.example.cinephilic.common.ResourceNotFoundException;
import com.example.cinephilic.promos.PromoDtos.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

@Service
@RequiredArgsConstructor
public class PromoService {

    private final PromoCodeRepository promoCodeRepository;

    @Transactional(readOnly = true)
    public PromoValidateResponse validatePromo(PromoValidateRequest req) {
        String code = req.code().trim().toUpperCase();
        PromoCode promo = promoCodeRepository.findByCodeIgnoreCase(code).orElse(null);

        if (promo == null) {
            return new PromoValidateResponse(false, code, 0, "Invalid promo code. Try \"CINE50\" for ₹50 off.");
        }
        if (!Boolean.TRUE.equals(promo.getActive()) || (promo.getExpiresAt() != null && promo.getExpiresAt().isBefore(Instant.now()))) {
            return new PromoValidateResponse(false, code, 0, "This promo code has expired or is inactive.");
        }
        if (req.subtotal() < promo.getMinOrderAmount()) {
            return new PromoValidateResponse(false, code, 0, "Minimum order of ₹" + promo.getMinOrderAmount() + " required.");
        }
        String normalized = promo.getCode().toUpperCase();
        return new PromoValidateResponse(true, normalized, promo.getDiscountAmount(),
                "Promo code \"" + normalized + "\" applied! ₹" + promo.getDiscountAmount() + " Discount");
    }

    @Transactional(readOnly = true)
    public List<PromoCode> getAllPromos() {
        return promoCodeRepository.findAll();
    }

    @Transactional
    public PromoCode createPromo(PromoUpsertRequest req) {
        String code = req.code().trim().toUpperCase();
        if (promoCodeRepository.findByCodeIgnoreCase(code).isPresent()) {
            throw new ConflictException("Promo code already exists: " + code);
        }
        return promoCodeRepository.save(PromoCode.builder()
                .code(code).discountAmount(req.discountAmount()).minOrderAmount(req.minOrderAmount())
                .active(req.active() == null || req.active()).expiresAt(req.expiresAt())
                .build());
    }

    @Transactional
    public PromoCode updatePromo(Long id, PromoUpsertRequest req) {
        PromoCode promo = promoCodeRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Promo not found: " + id));
        promo.setCode(req.code().trim().toUpperCase());
        promo.setDiscountAmount(req.discountAmount());
        promo.setMinOrderAmount(req.minOrderAmount());
        if (req.active() != null) promo.setActive(req.active());
        promo.setExpiresAt(req.expiresAt());
        return promoCodeRepository.save(promo);
    }

    @Transactional
    public void deletePromo(Long id) {
        if (!promoCodeRepository.existsById(id)) throw new ResourceNotFoundException("Promo not found: " + id);
        promoCodeRepository.deleteById(id);
    }
}
