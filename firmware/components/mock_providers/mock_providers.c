/**
 * @file mock_providers.c
 * @brief Deterministic synthetic ECG and accelerometer providers for Pulse Care.
 */

#include "mock_providers.h"

#include <math.h>
#include <string.h>

#ifndef PC_TWO_PI
#define PC_TWO_PI 6.28318530717958647692
#endif

static float gaussian_pulse(float phase, float center, float width, float weight)
{
    float diff = (phase - center) / width;
    return weight * expf(-0.5f * diff * diff);
}

static float clampf_val(float val, float lo, float hi)
{
    if (val < lo) {
        return lo;
    }
    if (val > hi) {
        return hi;
    }
    return val;
}

/* --------------------------------------------------------------------------
 * Mock ECG provider (implements pc_ad8232_ops_t)
 * -------------------------------------------------------------------------- */

void pc_mock_ecg_default_ctx(pc_mock_ecg_ctx_t *ctx)
{
    if (ctx == NULL) {
        return;
    }
    memset(ctx, 0, sizeof(*ctx));
    ctx->heart_rate_bpm = 72.0f;
    ctx->baseline_mv = 1650.0f;
    ctx->amplitude_mv = 900.0f;
    ctx->lead_off_pos = false;
    ctx->lead_off_neg = false;
}

pc_status_t pc_mock_ecg_set_lead_off(pc_mock_ecg_ctx_t *ctx, bool lo_plus, bool lo_minus)
{
    if (ctx == NULL) {
        return PC_ERR_INVALID_ARG;
    }
    ctx->lead_off_pos = lo_plus;
    ctx->lead_off_neg = lo_minus;
    return PC_OK;
}

static pc_status_t mock_ecg_init(void *raw_ctx, const pc_ad8232_config_t *config)
{
    pc_mock_ecg_ctx_t *ctx = (pc_mock_ecg_ctx_t *)raw_ctx;
    if (ctx == NULL || config == NULL) {
        return PC_ERR_INVALID_ARG;
    }
    if (!isfinite(ctx->heart_rate_bpm) || ctx->heart_rate_bpm <= 0.0f) {
        return PC_ERR_INVALID_ARG;
    }
    if (!isfinite(ctx->baseline_mv) || !isfinite(ctx->amplitude_mv) || ctx->amplitude_mv < 0.0f) {
        return PC_ERR_INVALID_ARG;
    }

    ctx->sample_rate_hz = config->sample_rate_hz;
    ctx->adc_vref_mv = config->adc_vref_mv;
    ctx->adc_max_counts = config->adc_max_counts;
    ctx->sequence = 0U;
    ctx->last_timestamp_us = 0U;
    ctx->has_last_timestamp = false;
    ctx->initialized = true;
    return PC_OK;
}

static pc_status_t mock_ecg_deinit(void *raw_ctx)
{
    pc_mock_ecg_ctx_t *ctx = (pc_mock_ecg_ctx_t *)raw_ctx;
    if (ctx == NULL || !ctx->initialized) {
        return PC_ERR_NOT_INIT;
    }
    ctx->initialized = false;
    ctx->has_last_timestamp = false;
    return PC_OK;
}

static pc_status_t mock_ecg_read_sample(void *raw_ctx,
                                        pc_timestamp_us_t timestamp_us,
                                        pc_ecg_sample_t *out_sample)
{
    pc_mock_ecg_ctx_t *ctx = (pc_mock_ecg_ctx_t *)raw_ctx;
    if (ctx == NULL || out_sample == NULL) {
        return PC_ERR_INVALID_ARG;
    }
    if (!ctx->initialized) {
        return PC_ERR_NOT_INIT;
    }
    if (ctx->has_last_timestamp && timestamp_us < ctx->last_timestamp_us) {
        return PC_ERR_INVALID_ARG;
    }

    float voltage_mv = ctx->baseline_mv;
    if (!ctx->lead_off_pos && !ctx->lead_off_neg) {
        double time_s = (double)timestamp_us / 1000000.0;
        double beats_per_sec = (double)ctx->heart_rate_bpm / 60.0;
        double total_beats = time_s * beats_per_sec;
        float phase = (float)(total_beats - floor(total_beats));

        /* Deterministic P-QRS-T synthetic shape for interface/plumbing tests only. */
        float norm_wave = 0.0f;
        norm_wave += gaussian_pulse(phase, 0.18f, 0.028f, 0.14f);  /* P wave */
        norm_wave += gaussian_pulse(phase, 0.30f, 0.010f, -0.15f); /* Q dip */
        norm_wave += gaussian_pulse(phase, 0.32f, 0.011f, 1.00f);  /* R spike */
        norm_wave += gaussian_pulse(phase, 0.34f, 0.012f, -0.25f); /* S dip */
        norm_wave += gaussian_pulse(phase, 0.56f, 0.045f, 0.28f);  /* T wave */

        voltage_mv = ctx->baseline_mv + (ctx->amplitude_mv * norm_wave);
    }

    voltage_mv = clampf_val(voltage_mv, 0.0f, ctx->adc_vref_mv);
    int32_t raw_counts = (int32_t)lroundf((voltage_mv / ctx->adc_vref_mv) * (float)ctx->adc_max_counts);
    if (raw_counts < 0) {
        raw_counts = 0;
    } else if (raw_counts > ctx->adc_max_counts) {
        raw_counts = ctx->adc_max_counts;
    }

    out_sample->timestamp_us = timestamp_us;
    out_sample->sequence = ctx->sequence++;
    out_sample->raw_counts = raw_counts;
    out_sample->millivolts = voltage_mv;
    out_sample->lead_off_pos = ctx->lead_off_pos;
    out_sample->lead_off_neg = ctx->lead_off_neg;
    out_sample->source = PC_SOURCE_MOCK_ECG;

    ctx->last_timestamp_us = timestamp_us;
    ctx->has_last_timestamp = true;
    return PC_OK;
}

static pc_status_t mock_ecg_read_lead_off(void *raw_ctx, bool *out_lo_plus, bool *out_lo_minus)
{
    pc_mock_ecg_ctx_t *ctx = (pc_mock_ecg_ctx_t *)raw_ctx;
    if (ctx == NULL || out_lo_plus == NULL || out_lo_minus == NULL) {
        return PC_ERR_INVALID_ARG;
    }
    if (!ctx->initialized) {
        return PC_ERR_NOT_INIT;
    }
    *out_lo_plus = ctx->lead_off_pos;
    *out_lo_minus = ctx->lead_off_neg;
    return PC_OK;
}

const pc_ad8232_ops_t *pc_mock_ecg_ops(void)
{
    static const pc_ad8232_ops_t s_mock_ecg_ops = {
        .init = mock_ecg_init,
        .deinit = mock_ecg_deinit,
        .read_sample = mock_ecg_read_sample,
        .read_lead_off = mock_ecg_read_lead_off,
    };
    return &s_mock_ecg_ops;
}

/* --------------------------------------------------------------------------
 * Mock accelerometer provider (implements pc_mpu6050_ops_t)
 * -------------------------------------------------------------------------- */

void pc_mock_accel_default_ctx(pc_mock_accel_ctx_t *ctx)
{
    if (ctx == NULL) {
        return;
    }
    memset(ctx, 0, sizeof(*ctx));
    ctx->static_ax_g = 0.0f;
    ctx->static_ay_g = 0.0f;
    ctx->static_az_g = 1.0f;
    ctx->motion_amp_g = 0.05f;
    ctx->motion_freq_hz = 1.0f;
    ctx->temp_c = 34.0f;
    ctx->include_gyro = true;
}

static pc_status_t mock_accel_init(void *raw_ctx, const pc_mpu6050_config_t *config)
{
    pc_mock_accel_ctx_t *ctx = (pc_mock_accel_ctx_t *)raw_ctx;
    if (ctx == NULL || config == NULL) {
        return PC_ERR_INVALID_ARG;
    }
    if (!isfinite(ctx->static_ax_g) || !isfinite(ctx->static_ay_g) || !isfinite(ctx->static_az_g)) {
        return PC_ERR_INVALID_ARG;
    }
    if (!isfinite(ctx->motion_amp_g) || ctx->motion_amp_g < 0.0f) {
        return PC_ERR_INVALID_ARG;
    }
    if (!isfinite(ctx->motion_freq_hz) || ctx->motion_freq_hz < 0.0f) {
        return PC_ERR_INVALID_ARG;
    }
    if (!isfinite(ctx->temp_c)) {
        return PC_ERR_INVALID_ARG;
    }

    ctx->sample_rate_hz = config->sample_rate_hz;
    ctx->who_am_i_value = PC_MPU6050_WHO_AM_I_VALUE;
    ctx->sequence = 0U;
    ctx->last_timestamp_us = 0U;
    ctx->has_last_timestamp = false;
    ctx->initialized = true;
    return PC_OK;
}

static pc_status_t mock_accel_deinit(void *raw_ctx)
{
    pc_mock_accel_ctx_t *ctx = (pc_mock_accel_ctx_t *)raw_ctx;
    if (ctx == NULL || !ctx->initialized) {
        return PC_ERR_NOT_INIT;
    }
    ctx->initialized = false;
    ctx->has_last_timestamp = false;
    return PC_OK;
}

static pc_status_t mock_accel_read_sample(void *raw_ctx,
                                          pc_timestamp_us_t timestamp_us,
                                          pc_accel_sample_t *out_sample)
{
    pc_mock_accel_ctx_t *ctx = (pc_mock_accel_ctx_t *)raw_ctx;
    if (ctx == NULL || out_sample == NULL) {
        return PC_ERR_INVALID_ARG;
    }
    if (!ctx->initialized) {
        return PC_ERR_NOT_INIT;
    }
    if (ctx->has_last_timestamp && timestamp_us < ctx->last_timestamp_us) {
        return PC_ERR_INVALID_ARG;
    }

    double time_s = (double)timestamp_us / 1000000.0;
    double angle = PC_TWO_PI * (double)ctx->motion_freq_hz * time_s;
    float wave_sin = (float)sin(angle);
    float wave_cos = (float)cos(angle);

    out_sample->timestamp_us = timestamp_us;
    out_sample->sequence = ctx->sequence++;
    out_sample->ax_g = ctx->static_ax_g + (ctx->motion_amp_g * wave_sin);
    out_sample->ay_g = ctx->static_ay_g + (ctx->motion_amp_g * 0.5f * wave_cos);
    out_sample->az_g = ctx->static_az_g + (ctx->motion_amp_g * 0.25f * wave_sin);
    out_sample->temp_c = ctx->temp_c;

    if (ctx->include_gyro) {
        out_sample->gx_dps = 2.0f * wave_sin;
        out_sample->gy_dps = 1.5f * wave_cos;
        out_sample->gz_dps = 0.5f * wave_sin;
        out_sample->gyro_valid = true;
    } else {
        out_sample->gx_dps = 0.0f;
        out_sample->gy_dps = 0.0f;
        out_sample->gz_dps = 0.0f;
        out_sample->gyro_valid = false;
    }

    out_sample->source = PC_SOURCE_MOCK_ACCEL;

    ctx->last_timestamp_us = timestamp_us;
    ctx->has_last_timestamp = true;
    return PC_OK;
}

static pc_status_t mock_accel_who_am_i(void *raw_ctx, uint8_t *out_id)
{
    pc_mock_accel_ctx_t *ctx = (pc_mock_accel_ctx_t *)raw_ctx;
    if (ctx == NULL || out_id == NULL) {
        return PC_ERR_INVALID_ARG;
    }
    if (!ctx->initialized) {
        return PC_ERR_NOT_INIT;
    }
    *out_id = ctx->who_am_i_value;
    return PC_OK;
}

const pc_mpu6050_ops_t *pc_mock_accel_ops(void)
{
    static const pc_mpu6050_ops_t s_mock_accel_ops = {
        .init = mock_accel_init,
        .deinit = mock_accel_deinit,
        .read_sample = mock_accel_read_sample,
        .who_am_i = mock_accel_who_am_i,
    };
    return &s_mock_accel_ops;
}
