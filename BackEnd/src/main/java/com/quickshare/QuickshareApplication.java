package com.quickshare;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@EnableScheduling
@SpringBootApplication
public class QuickshareApplication {

	public static void main(String[] args) {
		SpringApplication.run(QuickshareApplication.class, args);
	}

}
