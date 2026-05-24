package com.dasha.modules.reniec.service;

import com.dasha.modules.reniec.dto.ReniecResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.Map;

@Service
@Slf4j
public class ReniecService {

    private final RestTemplate restTemplate;

    public ReniecService() {
        this.restTemplate = new RestTemplate();
    }

    public ReniecResponse consultar(String dni) {
        if (dni == null || dni.length() != 8 || !dni.matches("\\d{8}")) {
            return null;
        }
        try {
            String url = "https://api.apis.net.pe/v2/reniec/dni?numero=" + dni;
            Map<String, Object> response = restTemplate.getForObject(url, Map.class);
            if (response == null) return null;
            return new ReniecResponse(
                    (String) response.getOrDefault("dni", dni),
                    (String) response.getOrDefault("nombres", ""),
                    (String) response.getOrDefault("apellidoPaterno", ""),
                    (String) response.getOrDefault("apellidoMaterno", ""),
                    (String) response.getOrDefault("codigoVerificacion", "")
            );
        } catch (Exception e) {
            log.warn("Error consultando DNI {}: {}", dni, e.getMessage());
            return null;
        }
    }
}
