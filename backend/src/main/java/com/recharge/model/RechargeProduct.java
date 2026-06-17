package com.recharge.model;

import java.math.BigDecimal;

public class RechargeProduct {
    private String id;
    private String name;
    private BigDecimal faceValue;
    private String category;
    private String status;

    public RechargeProduct() {}

    public RechargeProduct(String id, String name, BigDecimal faceValue, String category, String status) {
        this.id = id;
        this.name = name;
        this.faceValue = faceValue;
        this.category = category;
        this.status = status;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public BigDecimal getFaceValue() { return faceValue; }
    public void setFaceValue(BigDecimal faceValue) { this.faceValue = faceValue; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
}
