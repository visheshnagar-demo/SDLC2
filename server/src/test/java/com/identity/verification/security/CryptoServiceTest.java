package com.identity.verification.security;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

public class CryptoServiceTest {

    private CryptoService cryptoService;

    @BeforeEach
    void setUp() {
        cryptoService = new CryptoService("MDEyMzQ1Njc4OWFiY2RlZjAxMjM0NTY3ODlhYmNkZWY=");
    }

    @Test
    @DisplayName("AES-256-GCM encryption and decryption should roundtrip correctly")
    void testEncryptDecryptRoundtrip() {
        String sensitivePii = "PASSPORT_NUMBER_AB1234567";
        String encrypted = cryptoService.encrypt(sensitivePii);

        assertNotNull(encrypted);
        assertNotEquals(sensitivePii, encrypted);

        String decrypted = cryptoService.decrypt(encrypted);
        assertEquals(sensitivePii, decrypted);
    }

    @Test
    @DisplayName("SHA-256 hex digest should be deterministic and 64 characters long")
    void testSha256Hex() {
        String input = "test_audit_payload_string";
        String hash1 = cryptoService.sha256Hex(input);
        String hash2 = cryptoService.sha256Hex(input);

        assertNotNull(hash1);
        assertEquals(64, hash1.length());
        assertEquals(hash1, hash2);
    }

    @Test
    @DisplayName("Null input handling for crypto methods")
    void testNullInputs() {
        assertNull(cryptoService.encrypt(null));
        assertNull(cryptoService.decrypt(null));
        assertNotNull(cryptoService.sha256Hex(null));
    }
}
