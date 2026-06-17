package com.recharge;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class RechargeApplication {
    static {
        System.setProperty("file.encoding", "UTF-8");
    }

    public static void main(String[] args) {
        SpringApplication.run(RechargeApplication.class, args);
    }
}
