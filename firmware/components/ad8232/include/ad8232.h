/**
 * @file ad8232.h
 * @brief Hardware-agnostic driver interface for the AD8232 ECG front-end.
 */

#ifndef PC_AD8232_H
#define PC_AD8232_H

#include <stdbool.h>
#include <stdint.h>

#include "sensor_types.h"

#ifdef __cplusplus
extern "C" {
#endif

/** Default ESP32 pin assignments (aligned with Pulse Care team hardware). */
#define PC_AD8232_DEFAULT_ADC_GPIO        34    /* ADC1_CH6 (Wi-Fi-safe) */
#define PC_AD8232_DEFAULT_LO_PLUS_GPIO    32    /* Digital input LO+ */
#define PC_AD8232_DEFAULT_LO_MINUS_GPIO   33    /* Digital input LO- */
#define PC_AD8232_DEFAULT_SAMPLE_RATE_HZ  250U
#define PC_AD8232_DEFAULT_ADC_VREF_MV     3300.0f
#define PC_AD8232_DEFAULT_ADC_MAX_COUNTS  4095  /* Classic ESP32 12-bit ADC */

/**
 * @brief Configuration parameters for an AD8232 driver instance.
 */
typedef struct {
    int adc_gpio;             /**< Analog output GPIO (ADC1 recommended on classic ESP32). */
    int lo_plus_gpio;         /**< Lead-off positive detection GPIO. */
    int lo_minus_gpio;        /**< Lead-off negative detection GPIO. */
    uint32_t sample_rate_hz;  /**< Target sampling rate in Hz. */
    float adc_vref_mv;        /**< ADC full-scale reference voltage in millivolts. */
    int32_t adc_max_counts;   /**< Maximum raw ADC count (e.g., 4095 for 12-bit ADC). */
} pc_ad8232_config_t;

/**
 * @brief Backend operations vtable implemented by hardware or mock providers.
 */
typedef struct {
    pc_status_t (*init)(void *ctx, const pc_ad8232_config_t *config);
    pc_status_t (*deinit)(void *ctx);
    pc_status_t (*read_sample)(void *ctx,
                               pc_timestamp_us_t timestamp_us,
                               pc_ecg_sample_t *out_sample);
    pc_status_t (*read_lead_off)(void *ctx, bool *out_lo_plus, bool *out_lo_minus);
} pc_ad8232_ops_t;

/**
 * @brief AD8232 driver handle.
 */
typedef struct {
    const pc_ad8232_ops_t *ops;
    void *ctx;
    pc_ad8232_config_t config;
    bool initialized;
} pc_ad8232_t;

/** @brief Return default AD8232 configuration for classic ESP32. */
pc_ad8232_config_t pc_ad8232_default_config(void);

/**
 * @brief Initialize an AD8232 driver handle with the supplied backend ops and config.
 */
pc_status_t pc_ad8232_init(pc_ad8232_t *dev,
                           const pc_ad8232_ops_t *ops,
                           void *ctx,
                           const pc_ad8232_config_t *config);

/** @brief Deinitialize an AD8232 driver handle. */
pc_status_t pc_ad8232_deinit(pc_ad8232_t *dev);

/** @brief Read one timestamped ECG sample from the configured backend. */
pc_status_t pc_ad8232_read_sample(pc_ad8232_t *dev,
                                  pc_timestamp_us_t timestamp_us,
                                  pc_ecg_sample_t *out_sample);

/** @brief Read the AD8232 LO+ and LO- lead-off status flags. */
pc_status_t pc_ad8232_read_lead_off(pc_ad8232_t *dev,
                                    bool *out_lo_plus,
                                    bool *out_lo_minus);

/**
 * @brief Return the ESP32 hardware backend operations table.
 *
 * @note In this initial scaffold, hardware ADC/GPIO access is intentionally stubbed
 *       and returns PC_ERR_NOT_SUPPORTED until physical hardware bring-up.
 */
const pc_ad8232_ops_t *pc_ad8232_hw_ops(void);

#ifdef __cplusplus
}
#endif

#endif /* PC_AD8232_H */
