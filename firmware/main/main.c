/**
 * @file main.c
 * @brief Pulse Care initial ESP32 firmware entry point (hardware-free mock mode supported).
 *
 * Compiles under ESP-IDF (ESP_PLATFORM defined) for classic ESP32, and also supports
 * a bounded host smoke test when compiled without ESP_PLATFORM.
 */

#include <inttypes.h>
#include <stdbool.h>
#include <stdint.h>
#include <stdio.h>

#include "ad8232.h"
#include "mock_providers.h"
#include "mpu6050.h"
#include "sensor_types.h"

#ifdef ESP_PLATFORM
#include "esp_log.h"
#include "esp_timer.h"
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include "sdkconfig.h"

static const char *TAG = "pulse_care";

#define PC_APP_USE_MOCK        CONFIG_PC_USE_MOCK_SENSORS
#define PC_APP_SAMPLE_MS       CONFIG_PC_SAMPLE_PERIOD_MS
#define PC_APP_LOG_EVERY       CONFIG_PC_LOG_EVERY_N_FRAMES
#define PC_APP_AD8232_ADC_GPIO CONFIG_PC_AD8232_ADC_GPIO
#define PC_APP_AD8232_LOP_GPIO CONFIG_PC_AD8232_LO_PLUS_GPIO
#define PC_APP_AD8232_LON_GPIO CONFIG_PC_AD8232_LO_MINUS_GPIO
#define PC_APP_MPU_I2C_PORT    CONFIG_PC_MPU6050_I2C_PORT
#define PC_APP_MPU_SDA_GPIO    CONFIG_PC_MPU6050_SDA_GPIO
#define PC_APP_MPU_SCL_GPIO    CONFIG_PC_MPU6050_SCL_GPIO
#define PC_APP_MPU_I2C_ADDR    CONFIG_PC_MPU6050_I2C_ADDR
#define PC_APP_MPU_I2C_CLK_HZ  CONFIG_PC_MPU6050_I2C_CLK_HZ

#define PC_LOGI(fmt, ...) ESP_LOGI(TAG, fmt, ##__VA_ARGS__)
#define PC_LOGE(fmt, ...) ESP_LOGE(TAG, fmt, ##__VA_ARGS__)

static pc_timestamp_us_t platform_now_us(void)
{
    return (pc_timestamp_us_t)esp_timer_get_time();
}
#else
#ifndef PC_APP_USE_MOCK
#define PC_APP_USE_MOCK        1
#endif
#ifndef PC_APP_SAMPLE_MS
#define PC_APP_SAMPLE_MS       4
#endif
#ifndef PC_APP_LOG_EVERY
#define PC_APP_LOG_EVERY       1
#endif
#define PC_APP_AD8232_ADC_GPIO PC_AD8232_DEFAULT_ADC_GPIO
#define PC_APP_AD8232_LOP_GPIO PC_AD8232_DEFAULT_LO_PLUS_GPIO
#define PC_APP_AD8232_LON_GPIO PC_AD8232_DEFAULT_LO_MINUS_GPIO
#define PC_APP_MPU_I2C_PORT    PC_MPU6050_DEFAULT_I2C_PORT
#define PC_APP_MPU_SDA_GPIO    PC_MPU6050_DEFAULT_SDA_GPIO
#define PC_APP_MPU_SCL_GPIO    PC_MPU6050_DEFAULT_SCL_GPIO
#define PC_APP_MPU_I2C_ADDR    PC_MPU6050_DEFAULT_I2C_ADDR
#define PC_APP_MPU_I2C_CLK_HZ  PC_MPU6050_DEFAULT_I2C_CLK_HZ

#define PC_LOGI(fmt, ...) printf("[INFO] " fmt "\n", ##__VA_ARGS__)
#define PC_LOGE(fmt, ...) fprintf(stderr, "[ERROR] " fmt "\n", ##__VA_ARGS__)

static pc_timestamp_us_t s_host_sim_us = 0U;

static pc_timestamp_us_t platform_now_us(void)
{
    pc_timestamp_us_t current = s_host_sim_us;
    s_host_sim_us += (pc_timestamp_us_t)PC_APP_SAMPLE_MS * 1000U;
    return current;
}
#endif

static pc_status_t init_sensors(pc_ad8232_t *ecg_dev,
                                pc_mpu6050_t *imu_dev,
                                pc_mock_ecg_ctx_t *mock_ecg_ctx,
                                pc_mock_accel_ctx_t *mock_accel_ctx)
{
    pc_ad8232_config_t ecg_cfg = pc_ad8232_default_config();
    ecg_cfg.adc_gpio = PC_APP_AD8232_ADC_GPIO;
    ecg_cfg.lo_plus_gpio = PC_APP_AD8232_LOP_GPIO;
    ecg_cfg.lo_minus_gpio = PC_APP_AD8232_LON_GPIO;
    ecg_cfg.sample_rate_hz = (PC_APP_SAMPLE_MS > 0) ? (1000U / (uint32_t)PC_APP_SAMPLE_MS) : 1000U;
    if (ecg_cfg.sample_rate_hz == 0U) {
        ecg_cfg.sample_rate_hz = 1U;
    }

    pc_mpu6050_config_t imu_cfg = pc_mpu6050_default_config();
    imu_cfg.i2c_port = PC_APP_MPU_I2C_PORT;
    imu_cfg.sda_gpio = PC_APP_MPU_SDA_GPIO;
    imu_cfg.scl_gpio = PC_APP_MPU_SCL_GPIO;
    imu_cfg.i2c_addr = (uint8_t)PC_APP_MPU_I2C_ADDR;
    imu_cfg.i2c_clk_hz = (uint32_t)PC_APP_MPU_I2C_CLK_HZ;

#if PC_APP_USE_MOCK
    pc_mock_ecg_default_ctx(mock_ecg_ctx);
    pc_mock_accel_default_ctx(mock_accel_ctx);

    pc_status_t st = pc_ad8232_init(ecg_dev, pc_mock_ecg_ops(), mock_ecg_ctx, &ecg_cfg);
    if (st != PC_OK) {
        PC_LOGE("Failed to init mock AD8232: %s", pc_status_to_str(st));
        return st;
    }

    st = pc_mpu6050_init(imu_dev, pc_mock_accel_ops(), mock_accel_ctx, &imu_cfg);
    if (st != PC_OK) {
        PC_LOGE("Failed to init mock MPU6050: %s", pc_status_to_str(st));
        (void)pc_ad8232_deinit(ecg_dev);
        return st;
    }

    PC_LOGI("Sensors initialized in MOCK mode (AD8232 + MPU6050 interfaces).");
    return PC_OK;
#else
    (void)mock_ecg_ctx;
    (void)mock_accel_ctx;

    pc_status_t st = pc_ad8232_init(ecg_dev, pc_ad8232_hw_ops(), NULL, &ecg_cfg);
    if (st != PC_OK) {
        PC_LOGE("Failed to init AD8232 hardware backend: %s", pc_status_to_str(st));
        return st;
    }

    st = pc_mpu6050_init(imu_dev, pc_mpu6050_hw_ops(), NULL, &imu_cfg);
    if (st != PC_OK) {
        PC_LOGE("Failed to init MPU6050 hardware backend: %s", pc_status_to_str(st));
        (void)pc_ad8232_deinit(ecg_dev);
        return st;
    }

    PC_LOGI("Sensors initialized in HARDWARE mode.");
    return PC_OK;
#endif
}

static pc_status_t read_sensor_frame(pc_ad8232_t *ecg_dev,
                                     pc_mpu6050_t *imu_dev,
                                     uint32_t frame_seq,
                                     pc_sensor_frame_t *out_frame)
{
    pc_timestamp_us_t ts_us = platform_now_us();
    pc_sensor_frame_init(out_frame, ts_us, frame_seq);

    pc_status_t st = pc_ad8232_read_sample(ecg_dev, ts_us, &out_frame->ecg);
    if (st != PC_OK) {
        return st;
    }
    out_frame->ecg_valid = true;

    st = pc_mpu6050_read_sample(imu_dev, ts_us, &out_frame->accel);
    if (st != PC_OK) {
        return st;
    }
    out_frame->accel_valid = true;

    return pc_sensor_frame_validate(out_frame);
}

#ifdef ESP_PLATFORM
void app_main(void)
{
    pc_ad8232_t ecg_dev = {0};
    pc_mpu6050_t imu_dev = {0};
    pc_mock_ecg_ctx_t mock_ecg_ctx = {0};
    pc_mock_accel_ctx_t mock_accel_ctx = {0};

    PC_LOGI("Pulse Care firmware starting (target: classic ESP32, scaffold phase).");

    pc_status_t st = init_sensors(&ecg_dev, &imu_dev, &mock_ecg_ctx, &mock_accel_ctx);
    if (st != PC_OK) {
        PC_LOGE("Sensor initialization failed (%s); halting acquisition loop.",
                pc_status_to_str(st));
        return;
    }

    uint8_t who_am_i = 0U;
    if (pc_mpu6050_who_am_i(&imu_dev, &who_am_i) == PC_OK) {
        PC_LOGI("MPU6050 WHO_AM_I = 0x%02X", (unsigned int)who_am_i);
    }

    uint32_t frame_seq = 0U;
    TickType_t last_wake_tick = xTaskGetTickCount();
    TickType_t period_ticks = pdMS_TO_TICKS(PC_APP_SAMPLE_MS);
    if (period_ticks == 0U) {
        period_ticks = 1U;
    }
    for (;;) {
        pc_sensor_frame_t frame;
        st = read_sensor_frame(&ecg_dev, &imu_dev, frame_seq, &frame);
        if (st != PC_OK) {
            PC_LOGE("Frame %" PRIu32 " failed: %s", frame_seq, pc_status_to_str(st));
        } else if ((frame_seq % (uint32_t)PC_APP_LOG_EVERY) == 0U) {
            PC_LOGI("frame=%" PRIu32 " ts=%" PRIu64 "us ecg_mv=%.1f (raw=%" PRId32
                    ", lo=%d) accel=[%.3f, %.3f, %.3f]g gyro=[%.2f, %.2f, %.2f]dps",
                    frame.frame_sequence,
                    frame.frame_timestamp_us,
                    (double)frame.ecg.millivolts,
                    frame.ecg.raw_counts,
                    pc_ecg_is_lead_off(&frame.ecg) ? 1 : 0,
                    (double)frame.accel.ax_g,
                    (double)frame.accel.ay_g,
                    (double)frame.accel.az_g,
                    (double)frame.accel.gx_dps,
                    (double)frame.accel.gy_dps,
                    (double)frame.accel.gz_dps);
        }

        frame_seq++;
        vTaskDelayUntil(&last_wake_tick, period_ticks);
    }
}
#else
int main(void)
{
    pc_ad8232_t ecg_dev = {0};
    pc_mpu6050_t imu_dev = {0};
    pc_mock_ecg_ctx_t mock_ecg_ctx = {0};
    pc_mock_accel_ctx_t mock_accel_ctx = {0};

    PC_LOGI("Pulse Care host firmware smoke test starting.");

    pc_status_t st = init_sensors(&ecg_dev, &imu_dev, &mock_ecg_ctx, &mock_accel_ctx);
    if (st != PC_OK) {
        return 1;
    }

    uint8_t who_am_i = 0U;
    st = pc_mpu6050_who_am_i(&imu_dev, &who_am_i);
    if (st != PC_OK || who_am_i != PC_MPU6050_WHO_AM_I_VALUE) {
        PC_LOGE("Unexpected WHO_AM_I status=%s id=0x%02X",
                pc_status_to_str(st), (unsigned int)who_am_i);
        return 2;
    }
    PC_LOGI("MPU6050 WHO_AM_I = 0x%02X", (unsigned int)who_am_i);

    for (uint32_t frame_seq = 0U; frame_seq < 5U; ++frame_seq) {
        pc_sensor_frame_t frame;
        st = read_sensor_frame(&ecg_dev, &imu_dev, frame_seq, &frame);
        if (st != PC_OK) {
            PC_LOGE("Frame %" PRIu32 " failed: %s", frame_seq, pc_status_to_str(st));
            return 3;
        }
        PC_LOGI("frame=%" PRIu32 " ts=%" PRIu64 "us ecg_mv=%.1f (raw=%" PRId32
                ", lo=%d) accel=[%.3f, %.3f, %.3f]g gyro=[%.2f, %.2f, %.2f]dps",
                frame.frame_sequence,
                frame.frame_timestamp_us,
                (double)frame.ecg.millivolts,
                frame.ecg.raw_counts,
                pc_ecg_is_lead_off(&frame.ecg) ? 1 : 0,
                (double)frame.accel.ax_g,
                (double)frame.accel.ay_g,
                (double)frame.accel.az_g,
                (double)frame.accel.gx_dps,
                (double)frame.accel.gy_dps,
                (double)frame.accel.gz_dps);
    }

    (void)pc_ad8232_deinit(&ecg_dev);
    (void)pc_mpu6050_deinit(&imu_dev);
    PC_LOGI("Pulse Care host firmware smoke test PASSED.");
    return 0;
}
#endif
