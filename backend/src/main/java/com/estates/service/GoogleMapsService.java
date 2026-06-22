package com.estates.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

@Service
public class GoogleMapsService {

    @Value("${google.maps.api.key}")
    private String apiKey;

    private final RestTemplate restTemplate = new RestTemplate();
    private final ObjectMapper objectMapper = new ObjectMapper();

    public double[] geocodeAddress(String address) {
        try {
            String encodedAddress = address.replace(" ", "+");
            String url = "https://maps.googleapis.com/maps/api/geocode/json?address="
                + encodedAddress + "&key=" + apiKey;

            String response = restTemplate.getForObject(url, String.class);
            JsonNode root = objectMapper.readTree(response);
            JsonNode location = root.path("results").get(0)
                .path("geometry").path("location");

            double lat = location.path("lat").asDouble();
            double lng = location.path("lng").asDouble();
            return new double[]{lat, lng};

        } catch (Exception e) {
            // Return default coords if geocoding fails
            return new double[]{0.0, 0.0};
        }
    }
}
