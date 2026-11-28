package com.example.cinephilic.theatres;

import com.example.cinephilic.common.ConflictException;
import com.example.cinephilic.common.ResourceNotFoundException;
import com.example.cinephilic.shows.Show;
import com.example.cinephilic.shows.ShowRepository;
import com.example.cinephilic.theatres.TheatreDtos.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class TheatreService {

    private static final List<String> DEFAULT_TIMES = List.of("10:30 AM", "02:15 PM", "06:45 PM", "09:30 PM");

    private final TheatreRepository theatreRepository;
    private final ShowRepository showRepository;

    @Transactional(readOnly = true)
    public List<String> getAllCities() {
        return theatreRepository.findAllDistinctCities();
    }

    @Transactional(readOnly = true)
    public List<TheatreResponse> getTheatres(String city, Long movieId) {
        List<Theatre> theatres = (city == null || city.isBlank() || "all".equalsIgnoreCase(city))
                ? theatreRepository.findAll()
                : theatreRepository.findByCityIgnoreCaseOrderByNameAsc(city.trim());

        return theatres.stream().map(t -> {
            List<String> times = movieId == null ? DEFAULT_TIMES
                    : showRepository.findByMovieIdAndTheatreId(movieId, t.getId()).stream().map(Show::getShowTime).distinct().toList();
            return TheatreResponse.from(t, times.isEmpty() ? DEFAULT_TIMES : times);
        }).toList();
    }

    @Transactional
    public TheatreResponse createTheatre(TheatreUpsertRequest req) {
        String id = (req.id() != null && !req.id().isBlank()) ? req.id().trim() : "th-" + UUID.randomUUID().toString().substring(0, 6);
        if (theatreRepository.existsById(id)) throw new ConflictException("Theatre already exists: " + id);

        Theatre saved = theatreRepository.save(Theatre.builder()
                .id(id).name(req.name().trim()).city(req.city().trim()).location(req.location().trim())
                .format(req.format().trim()).distanceLabel(req.distance() != null ? req.distance().trim() : "2.5 km")
                .execPrice(req.execPrice()).vipPrice(req.vipPrice()).clubPrice(req.clubPrice())
                .build());
        return TheatreResponse.from(saved, DEFAULT_TIMES);
    }

    @Transactional
    public TheatreResponse updateTheatre(String id, TheatreUpsertRequest req) {
        Theatre theatre = theatreRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Theatre not found: " + id));
        theatre.setName(req.name().trim());
        theatre.setCity(req.city().trim());
        theatre.setLocation(req.location().trim());
        theatre.setFormat(req.format().trim());
        if (req.distance() != null) theatre.setDistanceLabel(req.distance().trim());
        theatre.setExecPrice(req.execPrice());
        theatre.setVipPrice(req.vipPrice());
        theatre.setClubPrice(req.clubPrice());
        return TheatreResponse.from(theatreRepository.save(theatre), DEFAULT_TIMES);
    }

    @Transactional
    public void deleteTheatre(String id) {
        if (!theatreRepository.existsById(id)) throw new ResourceNotFoundException("Theatre not found: " + id);
        theatreRepository.deleteById(id);
    }
}
