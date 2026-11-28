package com.example.cinephilic;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class CinephilicApplication {

	public static void main(String[] args) {
		SpringApplication.run(CinephilicApplication.class, args);
	}

}
