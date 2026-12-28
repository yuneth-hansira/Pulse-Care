/**
 * @file mpu6050.h
 * @brief Hardware-agnostic driver interface for the MPU6050 6-axis IMU.
 */

#ifndef PC_MPU6050_H
#define PC_MPU6050_H

#include <stdbool.h>
#include <stdint.h>

#include "sensor_types.h"

#ifdef __cplusplus
extern "C" {
#endif

/** Default ESP32 I2C parameters (aligned with Pulse Care team hardware). */
#define PC_MPU6050_DEFAULT_I2C_PORT        0
#define PC_MPU6050_DEFAULT_SDA_GPIO        22
#define PC_MPU6050_DEFAULT_SCL_GPIO        21
#define PC_MPU6050_DEFAULT_I2C_ADDR        0x68U
#define PC_MPU6050_ALT_I2C_ADDR            0x69U
#define PC_MPU6050_DEFAULT_I2C_CLK_HZ      100000U
#define PC_MPU6050_DEFAULT_SAMPLE_RATE_HZ  100U
#define PC_MPU6050_WHO_AM_I_VALUE          0x68U

/** @brief Full-scale accelerometer measurement range. */
typedef enum {
    PC_MPU6050_ACCEL_RANGE_2G = 0,
    PC_MPU6050_ACCEL_RANGE_4G = 1,
    PC_MPU6050_ACCEL_RANGE_8G = 2,
    PC_MPU6050_ACCEL_RANGE_16G = 3,
} pc_mpu6050_accel_range_t;

/** @brief Full-scale gyroscope measurement range. */
typedef enum {
    PC_MPU6050_GYRO_RANGE_250DPS = 0,
    PC_MPU6050_GYRO_RANGE_500DPS = 1,
    PC_MPU6050_GYRO_RANGE_1000DPS = 2,
    PC_MPU6050_GYRO_RANGE_2000DPS = 3,
} pc_mpu6050_gyro_range_t;

/**
 * @brief Configuration parameters for an MPU6050 driver instance.
 */
typedef struct {
    int i2c_port;
    int sda_gpio;
    int scl_gpio;
    uint8_t i2c_addr;
    uint32_t i2c_clk_hz;
    uint32_t sample_rate_hz;
    pc_mpu6050_accel_range_t accel_range;
    pc_mpu6050_gyro_range_t gyro_range;
} pc_mpu6050_config_t;

/**
 * @brief Backend operations vtable implemented by hardware or mock providers.
 */
typedef struct {
    pc_status_t (*init)(void *ctx, const pc_mpu6050_config_t *config);
    pc_status_t (*deinit)(void *ctx);
    pc_status_t (*read_sample)(void *ctx,
                               pc_timestamp_us_t timestamp_us,
                               pc_accel_sample_t *out_sample);
    pc_status_t (*who_am_i)(void *ctx, uint8_t *out_id);
} pc_mpu6050_ops_t;

/**
 * @brief MPU6050 driver handle.
 */
typedef struct {
    const pc_mpu6050_ops_t *ops;
    void *ctx;
    pc_mpu6050_config_t config;
    bool initialized;
} pc_mpu6050_t;

/** @brief Return default MPU6050 configuration for classic ESP32. */
pc_mpu6050_config_t pc_mpu6050_default_config(void);

/**
 * @brief Initialize an MPU6050 driver handle with the supplied backend ops and config.
 */
pc_status_t pc_mpu6050_init(pc_mpu6050_t *dev,
                            const pc_mpu6050_ops_t *ops,
                            void *ctx,
                            const pc_mpu6050_config_t *config);

/** @brief Deinitialize an MPU6050 driver handle. */
pc_status_t pc_mpu6050_deinit(pc_mpu6050_t *dev);

/** @brief Read one timestamped accelerometer/IMU sample from the configured backend. */
pc_status_t pc_mpu6050_read_sample(pc_mpu6050_t *dev,
                                   pc_timestamp_us_t timestamp_us,
                                   pc_accel_sample_t *out_sample);

/** @brief Read the WHO_AM_I register value (expected 0x68). */
pc_status_t pc_mpu6050_who_am_i(pc_mpu6050_t *dev, uint8_t *out_id);

/**
 * @brief Return the ESP32 I2C hardware backend operations table.
 *
 * @note In this initial scaffold, hardware I2C access is intentionally stubbed
 *       and returns PC_ERR_NOT_SUPPORTED until physical hardware bring-up.
 */
const pc_mpu6050_ops_t *pc_mpu6050_hw_ops(void);

#ifdef __cplusplus
}
#endif

#endif /* PC_MPU6050_H */
