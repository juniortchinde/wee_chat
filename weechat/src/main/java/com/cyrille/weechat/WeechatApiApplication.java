package com.cyrille.weechat;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;

@SpringBootApplication
@EnableJpaAuditing
public class WeechatApiApplication {

	public static void main(String[] args) {
		SpringApplication.run(WeechatApiApplication.class, args);
	}

}
