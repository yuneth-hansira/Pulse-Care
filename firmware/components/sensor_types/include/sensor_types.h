/**
 * @file sensor_types.h
 * @brief Common timestamped sensor data format and status codes for Pulse Care.
 */

#ifndef PC_SENSOR_TYPES_H
#define PC_SENSOR_TYPES_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

/** @brief Monotonic timestamp in microseconds (matches esp_timer_get_time()). */
typedef uint64_t pc_timestamp_us_t;

/** @brief Common status codes shared across Pulse Care firmware modules. */
typedef enum {
    PC_OK = 0,
    PC_ERR_INVALID_ARG = -1,
    PC_ERR_NOT_INIT = -2,
    PC_ERR_ALREADY_INIT = -3,
    PC_ERR_NOT_SUPPORTED = -4,
    PC_ERR_IO = -5,
    PC_ERR_TIMEOUT = -6,
    PC_ERR_INVALID_STATE = -7,
} pc_status_t;

/** @brief Identifies the producer of a sensor sample. */
typedef enum {
    PC_SOURCE_UNKNOWN = 0,
    PC_SOURCE_AD8232_HW = 1,
    PC_SOURCE_MPU6050_HW = 2,
    PC_SOURCE_MOCK_ECG = 3,
    PC_SOURCE_MOCK_ACCEL = 4,
} pc_source_id_t;

/**
 * @brief Timestamped ECG sample (from AD8232 hardware or mock provider).
 */
typedef struct {
    pc_timestamp_us_t timestamp_us; /**< Capture timestamp in microseconds. */
    uint32_t sequence;              /**< Monotonic per-provider sequence number. */
    int32_t raw_counts;             /**< Raw ADC reading (e.g., 0..4095 for 12-bit ESP32 ADC1). */
    float millivolts;               /**< Converted analog voltage in millivolts. */
    bool lead_off_pos;              /**< AD8232 LO+ lead-off indicator. */
    bool lead_off_neg;              /**< AD8232 LO- lead-off indicator. */
    pc_source_id_t source;          /**< Sample source identifier. */
} pc_ecg_sample_t;

/**
 * @brief Timestamped accelerometer (and optional gyro/temperature) sample.
 */
typedef struct {
    pc_timestamp_us_t timestamp_us; /**< Capture timestamp in microseconds. */
    uint32_t sequence;              /**< Monotonic per-provider sequence number. */
    float ax_g;                     /**< X-axis acceleration in g. */
    float ay_g;                     /**< Y-axis acceleration in g. */
    float az_g;                     /**< Z-axis acceleration in g. */
    float gx_dps;                   /**< X-axis angular velocity in deg/s (optional). */
    float gy_dps;                   /**< Y-axis angular velocity in deg/s (optional). */
    float gz_dps;                   /**< Z-axis angular velocity in deg/s (optional). */
    float temp_c;                   /**< Sensor die temperature in Celsius (optional). */
    bool gyro_valid;                /**< True when gx_dps/gy_dps/gz_dps contain valid readings. */
    pc_source_id_t source;          /**< Sample source identifier. */
} pc_accel_sample_t;

/**
 * @brief Combined timestamped sensor frame pairing ECG and motion samples.
 */
typedef struct {
    pc_timestamp_us_t frame_timestamp_us; /**< Frame acquisition timestamp in microseconds. */
    uint32_t frame_sequence;              /**< Monotonic frame sequence number. */
    pc_ecg_sample_t ecg;                  /**< ECG sample payload. */
    pc_accel_sample_t accel;              /**< Accelerometer/IMU sample payload. */
    bool ecg_valid;                       /**< True when ecg contains a populated sample. */
    bool accel_valid;                     /**< True when accel contains a populated sample. */
} pc_sensor_frame_t;

/** @brief Convert a status code to a concise human-readable string. */
const char *pc_status_to_str(pc_status_t status);

/** @brief Convert a source identifier to a concise human-readable string. */
const char *pc_source_to_str(pc_source_id_t source);

/** @brief Zero-initialize an ECG sample structure. */
void pc_ecg_sample_init(pc_ecg_sample_t *sample);

/** @brief Zero-initialize an accelerometer sample structure. */
void pc_accel_sample_init(pc_accel_sample_t *sample);

/** @brief Initialize a sensor frame with the given timestamp and sequence number. */
void pc_sensor_frame_init(pc_sensor_frame_t *frame,
                          pc_timestamp_us_t timestamp_us,
                          uint32_t sequence);

/** @brief Return true if either lead-off flag is asserted (or false if sample is NULL). */
bool pc_ecg_is_lead_off(const pc_ecg_sample_t *sample);

/** @brief Validate an ECG sample (non-null, known source, finite values, non-negative raw counts). */
pc_status_t pc_ecg_sample_validate(const pc_ecg_sample_t *sample);

/** @brief Validate an accelerometer sample (non-null, known source, finite values). */
pc_status_t pc_accel_sample_validate(const pc_accel_sample_t *sample);

/** @brief Validate a sensor frame and every populated sub-sample inside it. */
pc_status_t pc_sensor_frame_validate(const pc_sensor_frame_t *frame);

/**
 * @brief Return the absolute timestamp skew in microseconds between ECG and accel samples.
 * Returns 0 if frame is NULL or either sub-sample is marked invalid.
 */
uint64_t pc_sensor_frame_time_delta_us(const pc_sensor_frame_t *frame);

#ifdef __cplusplus
}
#endif

#endif /* PC_SENSOR_TYPES_H */
