/**
 * @file ad8232.c
 * @brief AD8232 driver interface dispatch and stubbed hardware backend.
 */

#include "ad8232.h"

#include <math.h>
#include <string.h>

static bool ad8232_config_is_valid(const pc_ad8232_config_t *config)
{
    if (config == NULL) {
        return false;
    }
    if (config->adc_gpio < 0 || config->lo_plus_gpio < 0 || config->lo_minus_gpio < 0) {
        return false;
    }
    if (config->sample_rate_hz == 0U) {
        return false;
    }
    if (!isfinite(config->adc_vref_mv) || config->adc_vref_mv <= 0.0f) {
        return false;
    }
    if (config->adc_max_counts <= 0) {
        return false;
    }
    return true;
}

pc_ad8232_config_t pc_ad8232_default_config(void)
{
    pc_ad8232_config_t cfg = {
        .adc_gpio = PC_AD8232_DEFAULT_ADC_GPIO,
        .lo_plus_gpio = PC_AD8232_DEFAULT_LO_PLUS_GPIO,
        .lo_minus_gpio = PC_AD8232_DEFAULT_LO_MINUS_GPIO,
        .sample_rate_hz = PC_AD8232_DEFAULT_SAMPLE_RATE_HZ,
        .adc_vref_mv = PC_AD8232_DEFAULT_ADC_VREF_MV,
        .adc_max_counts = PC_AD8232_DEFAULT_ADC_MAX_COUNTS,
    };
    return cfg;
}

pc_status_t pc_ad8232_init(pc_ad8232_t *dev,
                           const pc_ad8232_ops_t *ops,
                           void *ctx,
                           const pc_ad8232_config_t *config)
{
    if (dev == NULL || ops == NULL || !ad8232_config_is_valid(config)) {
        return PC_ERR_INVALID_ARG;
    }
    if (dev->initialized) {
        return PC_ERR_ALREADY_INIT;
    }
    if (ops->init == NULL || ops->deinit == NULL || ops->read_sample == NULL) {
        return PC_ERR_INVALID_ARG;
    }

    pc_status_t status = ops->init(ctx, config);
    if (status != PC_OK) {
        return status;
    }

    dev->ops = ops;
    dev->ctx = ctx;
    dev->config = *config;
    dev->initialized = true;
    return PC_OK;
}

pc_status_t pc_ad8232_deinit(pc_ad8232_t *dev)
{
    if (dev == NULL) {
        return PC_ERR_INVALID_ARG;
    }
    if (!dev->initialized || dev->ops == NULL || dev->ops->deinit == NULL) {
        return PC_ERR_NOT_INIT;
    }

    pc_status_t status = dev->ops->deinit(dev->ctx);
    memset(dev, 0, sizeof(*dev));
    return status;
}

pc_status_t pc_ad8232_read_sample(pc_ad8232_t *dev,
                                  pc_timestamp_us_t timestamp_us,
                                  pc_ecg_sample_t *out_sample)
{
    if (dev == NULL || out_sample == NULL) {
        return PC_ERR_INVALID_ARG;
    }
    if (!dev->initialized || dev->ops == NULL || dev->ops->read_sample == NULL) {
        return PC_ERR_NOT_INIT;
    }

    pc_ecg_sample_init(out_sample);
    pc_status_t status = dev->ops->read_sample(dev->ctx, timestamp_us, out_sample);
    if (status != PC_OK) {
        return status;
    }
    return pc_ecg_sample_validate(out_sample);
}

pc_status_t pc_ad8232_read_lead_off(pc_ad8232_t *dev,
                                    bool *out_lo_plus,
                                    bool *out_lo_minus)
{
    if (dev == NULL || out_lo_plus == NULL || out_lo_minus == NULL) {
        return PC_ERR_INVALID_ARG;
    }
    if (!dev->initialized || dev->ops == NULL) {
        return PC_ERR_NOT_INIT;
    }
    if (dev->ops->read_lead_off == NULL) {
        return PC_ERR_NOT_SUPPORTED;
    }

    return dev->ops->read_lead_off(dev->ctx, out_lo_plus, out_lo_minus);
}

/* --------------------------------------------------------------------------
 * Stubbed ESP32 hardware backend (to be implemented during hardware bring-up)
 * -------------------------------------------------------------------------- */

static pc_status_t ad8232_hw_init_stub(void *ctx, const pc_ad8232_config_t *config)
{
    (void)ctx;
    (void)config;
    return PC_ERR_NOT_SUPPORTED;
}

static pc_status_t ad8232_hw_deinit_stub(void *ctx)
{
    (void)ctx;
    return PC_ERR_NOT_SUPPORTED;
}

static pc_status_t ad8232_hw_read_sample_stub(void *ctx,
                                              pc_timestamp_us_t timestamp_us,
                                              pc_ecg_sample_t *out_sample)
{
    (void)ctx;
    (void)timestamp_us;
    (void)out_sample;
    return PC_ERR_NOT_SUPPORTED;
}

static pc_status_t ad8232_hw_read_lead_off_stub(void *ctx,
                                                bool *out_lo_plus,
                                                bool *out_lo_minus)
{
    (void)ctx;
    (void)out_lo_plus;
    (void)out_lo_minus;
    return PC_ERR_NOT_SUPPORTED;
}

const pc_ad8232_ops_t *pc_ad8232_hw_ops(void)
{
    static const pc_ad8232_ops_t s_hw_ops = {
        .init = ad8232_hw_init_stub,
        .deinit = ad8232_hw_deinit_stub,
        .read_sample = ad8232_hw_read_sample_stub,
        .read_lead_off = ad8232_hw_read_lead_off_stub,
    };
    return &s_hw_ops;
}
