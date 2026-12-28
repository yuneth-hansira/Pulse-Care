/**
 * @file sensor_types.c
 * @brief Validation and helper functions for Pulse Care common sensor types.
 */

#include "sensor_types.h"

#include <math.h>
#include <string.h>

const char *pc_status_to_str(pc_status_t status)
{
    switch (status) {
        case PC_OK:                return "PC_OK";
        case PC_ERR_INVALID_ARG:   return "PC_ERR_INVALID_ARG";
        case PC_ERR_NOT_INIT:      return "PC_ERR_NOT_INIT";
        case PC_ERR_ALREADY_INIT:  return "PC_ERR_ALREADY_INIT";
        case PC_ERR_NOT_SUPPORTED: return "PC_ERR_NOT_SUPPORTED";
        case PC_ERR_IO:            return "PC_ERR_IO";
        case PC_ERR_TIMEOUT:       return "PC_ERR_TIMEOUT";
        case PC_ERR_INVALID_STATE: return "PC_ERR_INVALID_STATE";
        default:                   return "PC_ERR_UNKNOWN";
    }
}

const char *pc_source_to_str(pc_source_id_t source)
{
    switch (source) {
        case PC_SOURCE_AD8232_HW:  return "AD8232_HW";
        case PC_SOURCE_MPU6050_HW: return "MPU6050_HW";
        case PC_SOURCE_MOCK_ECG:   return "MOCK_ECG";
        case PC_SOURCE_MOCK_ACCEL: return "MOCK_ACCEL";
        case PC_SOURCE_UNKNOWN:
        default:                   return "UNKNOWN";
    }
}

void pc_ecg_sample_init(pc_ecg_sample_t *sample)
{
    if (sample == NULL) {
        return;
    }
    memset(sample, 0, sizeof(*sample));
    sample->source = PC_SOURCE_UNKNOWN;
}

void pc_accel_sample_init(pc_accel_sample_t *sample)
{
    if (sample == NULL) {
        return;
    }
    memset(sample, 0, sizeof(*sample));
    sample->source = PC_SOURCE_UNKNOWN;
}

void pc_sensor_frame_init(pc_sensor_frame_t *frame,
                          pc_timestamp_us_t timestamp_us,
                          uint32_t sequence)
{
    if (frame == NULL) {
        return;
    }
    memset(frame, 0, sizeof(*frame));
    frame->frame_timestamp_us = timestamp_us;
    frame->frame_sequence = sequence;
    frame->ecg.source = PC_SOURCE_UNKNOWN;
    frame->accel.source = PC_SOURCE_UNKNOWN;
}

bool pc_ecg_is_lead_off(const pc_ecg_sample_t *sample)
{
    if (sample == NULL) {
        return false;
    }
    return sample->lead_off_pos || sample->lead_off_neg;
}

pc_status_t pc_ecg_sample_validate(const pc_ecg_sample_t *sample)
{
    if (sample == NULL) {
        return PC_ERR_INVALID_ARG;
    }
    if (sample->source == PC_SOURCE_UNKNOWN) {
        return PC_ERR_INVALID_STATE;
    }
    if (sample->raw_counts < 0) {
        return PC_ERR_INVALID_STATE;
    }
    if (!isfinite(sample->millivolts)) {
        return PC_ERR_INVALID_STATE;
    }
    return PC_OK;
}

pc_status_t pc_accel_sample_validate(const pc_accel_sample_t *sample)
{
    if (sample == NULL) {
        return PC_ERR_INVALID_ARG;
    }
    if (sample->source == PC_SOURCE_UNKNOWN) {
        return PC_ERR_INVALID_STATE;
    }
    if (!isfinite(sample->ax_g) || !isfinite(sample->ay_g) || !isfinite(sample->az_g)) {
        return PC_ERR_INVALID_STATE;
    }
    if (sample->gyro_valid) {
        if (!isfinite(sample->gx_dps) || !isfinite(sample->gy_dps) || !isfinite(sample->gz_dps)) {
            return PC_ERR_INVALID_STATE;
        }
    }
    if (!isfinite(sample->temp_c)) {
        return PC_ERR_INVALID_STATE;
    }
    return PC_OK;
}

pc_status_t pc_sensor_frame_validate(const pc_sensor_frame_t *frame)
{
    if (frame == NULL) {
        return PC_ERR_INVALID_ARG;
    }
    if (frame->ecg_valid) {
        pc_status_t st = pc_ecg_sample_validate(&frame->ecg);
        if (st != PC_OK) {
            return st;
        }
    }
    if (frame->accel_valid) {
        pc_status_t st = pc_accel_sample_validate(&frame->accel);
        if (st != PC_OK) {
            return st;
        }
    }
    return PC_OK;
}

uint64_t pc_sensor_frame_time_delta_us(const pc_sensor_frame_t *frame)
{
    if (frame == NULL || !frame->ecg_valid || !frame->accel_valid) {
        return 0U;
    }
    if (frame->ecg.timestamp_us >= frame->accel.timestamp_us) {
        return frame->ecg.timestamp_us - frame->accel.timestamp_us;
    }
    return frame->accel.timestamp_us - frame->ecg.timestamp_us;
}
