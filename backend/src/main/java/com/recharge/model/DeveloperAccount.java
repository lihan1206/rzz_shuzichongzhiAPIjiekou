package com.recharge.model;

public class DeveloperAccount {
    private String appKey;
    private String appName;
    private String appSecret;
    private String status;

    public DeveloperAccount() {}

    public DeveloperAccount(String appKey, String appName, String appSecret, String status) {
        this.appKey = appKey;
        this.appName = appName;
        this.appSecret = appSecret;
        this.status = status;
    }

    public String getAppKey() { return appKey; }
    public void setAppKey(String appKey) { this.appKey = appKey; }

    public String getAppName() { return appName; }
    public void setAppName(String appName) { this.appName = appName; }

    public String getAppSecret() { return appSecret; }
    public void setAppSecret(String appSecret) { this.appSecret = appSecret; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
}
