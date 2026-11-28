package com.example.cinephilic.theatres;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.util.List;

public final class TheatreDtos {

    private TheatreDtos() {}

    public record TheatreResponse(
            String id, String name, String city, String location, String format,
            String distance, Integer execPrice, Integer vipPrice, Integer clubPrice, List<String> times
    ) {
        public static TheatreResponse from(Theatre t, List<String> times) {
            return new TheatreResponse(
                    t.getId(), t.getName(), t.getCity(), t.getLocation(), t.getFormat(),
                    t.getDistanceLabel(), t.getExecPrice(), t.getVipPrice(), t.getClubPrice(), times
            );
        }
    }

    public record TheatreUpsertRequest(
            String id,
            @NotBlank String name,
            @NotBlank String city,
            @NotBlank String location,
            @NotBlank String format,
            String distance,
            @NotNull @Min(1) Integer execPrice,
            @NotNull @Min(1) Integer vipPrice,
            @NotNull @Min(1) Integer clubPrice
    ) {}
}
