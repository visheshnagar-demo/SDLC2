package com.identity.verification.config;

import com.zaxxer.hikari.HikariConfig;
import com.zaxxer.hikari.HikariDataSource;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Primary;

import javax.sql.DataSource;

@Configuration
public class DataSourceConfig {

    @Value("${DATABASE_URL:}")
    private String rawDatabaseUrl;

    @Value("${spring.datasource.username:sa}")
    private String username;

    @Value("${spring.datasource.password:}")
    private String password;

    @Bean
    @Primary
    public DataSource dataSource() {
        String jdbcUrl;

        if (rawDatabaseUrl != null && !rawDatabaseUrl.trim().isEmpty()) {
            if (rawDatabaseUrl.startsWith("sqlite:///") || rawDatabaseUrl.startsWith("sqlite://")) {
                String dbPath = rawDatabaseUrl.replaceFirst("^sqlite:/{2,3}", "");
                jdbcUrl = "jdbc:sqlite:" + dbPath;
            } else if (rawDatabaseUrl.startsWith("postgresql://") || rawDatabaseUrl.startsWith("postgres://")) {
                jdbcUrl = rawDatabaseUrl.replaceFirst("^postgres(ql)?://", "jdbc:postgresql://");
            } else if (!rawDatabaseUrl.startsWith("jdbc:")) {
                jdbcUrl = "jdbc:" + rawDatabaseUrl;
            } else {
                jdbcUrl = rawDatabaseUrl;
            }
        } else {
            jdbcUrl = "jdbc:h2:mem:identitydb;DB_CLOSE_DELAY=-1;DB_CLOSE_ON_EXIT=FALSE;MODE=PostgreSQL";
        }

        HikariConfig config = new HikariConfig();
        config.setJdbcUrl(jdbcUrl);

        if (jdbcUrl.startsWith("jdbc:sqlite:")) {
            config.setDriverClassName("org.sqlite.JDBC");
            config.setConnectionTestQuery("SELECT 1");
            config.setMaximumPoolSize(1);
        } else if (jdbcUrl.startsWith("jdbc:postgresql:")) {
            config.setDriverClassName("org.postgresql.Driver");
            config.setUsername(username);
            config.setPassword(password);
        } else {
            config.setDriverClassName("org.h2.Driver");
            config.setUsername(username);
            config.setPassword(password);
        }

        return new HikariDataSource(config);
    }
}
