/**
 * @file mock_providers.h
 * @brief Deterministic mock ECG and accelerometer data providers for hardware-free testing.
 *
 * These providers implement the exact pc_ad8232_ops_t and pc_mpu6050_ops_t driver
 * interfaces so firmware plumbing, timestamps, and unit tests can run without sensors.
 */

#ifndef PC_MOCK_PROVIDERS_H
#define PC_MOCK_PROVIDERS_H

#include <stdbool.h>
#include <stdint.h>

#include "ad8232.h"
#include "mpu6050.h"
#include "sensor_types.h"

#ifdef __cplusplus
extern "C" {
#endif

/**
 * @brief Configuration and internal state for the deterministic mock ECG provider.
 */
typedef struct {
    /* User-configurable parameters */
    float heart_rate_bpm;       /**< Simulated beat frequency in BPM (e.g., 72.0). */
    float baseline_mv;          /**< Baseline DC offset in mV (e.g., 1650.0). */
    float amplitude_mv;         /**< Peak R-wave amplitude above baseline in mV (e.g., 900.0). */
    bool lead_off_pos;          /**< Simulated LO+ state. */
    bool lead_off_neg;          /**< Simulated LO- state. */

    /* Internal runtime state (initialized by init) */
    uint32_t sample_rate_hz;
    float adc_vref_mv;
    int32_t adc_max_counts;
    uint32_t sequence;
    pc_timestamp_us_t last_timestamp_us;
    bool has_last_timestamp;
    bool initialized;
} pc_mock_ecg_ctx_t;

/**
 * @brief Configuration and internal state for the deterministic mock accelerometer provider.
 */
typedef struct {
    /* User-configurable parameters */
    float static_ax_g;          /**< Resting X-axis gravity component in g. */
    float static_ay_g;          /**< Resting Y-axis gravity component in g. */
    float static_az_g;          /**< Resting Z-axis gravity component in g (default 1.0). */
    float motion_amp_g;         /**< Sinusoidal motion amplitude in g (0.0 for static). */
    float motion_freq_hz;       /**< Sinusoidal motion frequency in Hz. */
    float temp_c;               /**< Simulated sensor temperature in Celsius. */
    bool include_gyro;          /**< When true, populate simulated gyro fields. */

    /* Internal runtime state (initialized by init) */
    uint32_t sample_rate_hz;
    uint8_t who_am_i_value;
    uint32_t sequence;
    pc_timestamp_us_t last_timestamp_us;
    bool has_last_timestamp;
    bool initialized;
} pc_mock_accel_ctx_t;

/** @brief Populate a mock ECG context with sensible defaults (72 BPM, leads connected). */
void pc_mock_ecg_default_ctx(pc_mock_ecg_ctx_t *ctx);

/** @brief Dynamically update simulated AD8232 lead-off flags at runtime. */
pc_status_t pc_mock_ecg_set_lead_off(pc_mock_ecg_ctx_t *ctx, bool lo_plus, bool lo_minus);

/** @brief Return the pc_ad8232_ops_t vtable backed by pc_mock_ecg_ctx_t. */
const pc_ad8232_ops_t *pc_mock_ecg_ops(void);

/** @brief Populate a mock accelerometer context with sensible defaults (resting 1g on Z). */
void pc_mock_accel_default_ctx(pc_mock_accel_ctx_t *ctx);

/** @brief Return the pc_mpu6050_ops_t vtable backed by pc_mock_accel_ctx_t. */
const pc_mpu6050_ops_t *pc_mock_accel_ops(void);

#ifdef __cplusplus
}
#endif

#endif /* PC_MOCK_PROVIDERS_H */
