package com.dasha;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;

@SpringBootApplication
@EnableJpaAuditing
public class DashaApplication {

    public static void main(String[] args) {
        SpringApplication.run(DashaApplication.class, args);
    }
}
