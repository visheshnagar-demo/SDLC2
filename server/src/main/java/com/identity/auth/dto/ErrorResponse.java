package com.identity.auth.dto;

import java.time.ZonedDateTime;

public class ErrorResponse {

    private String detail;
    private int status;
    private ZonedDateTime timestamp;

    public ErrorResponse() {
        this.timestamp = ZonedDateTime.now();
    }

    public ErrorResponse(String detail, int status) {
        this.detail = detail;
        this.status = status;
        this.timestamp = ZonedDateTime.now();
    }

    public String getDetail() {
        return detail;
    }

    public void setDetail(String detail) {
        this.detail = detail;
    }

    public int getStatus() {
        return status;
    }

    public void setStatus(int status) {
        this.status = status;
    }

    public ZonedDateTime getTimestamp() {
        return timestamp;
    }

    public void setTimestamp(ZonedDateTime timestamp) {
        this.timestamp = timestamp;
    }
}
