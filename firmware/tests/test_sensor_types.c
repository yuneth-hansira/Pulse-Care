#include "sensor_types.h"
#include "test_harness.h"

#include <math.h>

static void test_status_and_source_strings(void)
{
    PC_TEST_ASSERT_STR_EQ("PC_OK", pc_status_to_str(PC_OK));
    PC_TEST_ASSERT_STR_EQ("PC_ERR_NOT_SUPPORTED", pc_status_to_str(PC_ERR_NOT_SUPPORTED));
    PC_TEST_ASSERT_STR_EQ("MOCK_ECG", pc_source_to_str(PC_SOURCE_MOCK_ECG));
    PC_TEST_ASSERT_STR_EQ("MOCK_ACCEL", pc_source_to_str(PC_SOURCE_MOCK_ACCEL));
    PC_TEST_ASSERT_STR_EQ("AD8232_HW", pc_source_to_str(PC_SOURCE_AD8232_HW));
    PC_TEST_ASSERT_STR_EQ("MPU6050_HW", pc_source_to_str(PC_SOURCE_MPU6050_HW));
}

static void test_ecg_validation_and_lead_off(void)
{
    pc_ecg_sample_t ecg;
    pc_ecg_sample_init(&ecg);

    PC_TEST_ASSERT_EQ_INT(PC_ERR_INVALID_ARG, pc_ecg_sample_validate(NULL));
    PC_TEST_ASSERT_EQ_INT(PC_ERR_INVALID_STATE, pc_ecg_sample_validate(&ecg));

    ecg.source = PC_SOURCE_MOCK_ECG;
    ecg.raw_counts = 2048;
    ecg.millivolts = 1650.0f;
    ecg.timestamp_us = 4000U;
    PC_TEST_ASSERT_EQ_INT(PC_OK, pc_ecg_sample_validate(&ecg));
    PC_TEST_ASSERT(!pc_ecg_is_lead_off(&ecg));

    ecg.lead_off_pos = true;
    PC_TEST_ASSERT(pc_ecg_is_lead_off(&ecg));
    ecg.lead_off_pos = false;
    ecg.lead_off_neg = true;
    PC_TEST_ASSERT(pc_ecg_is_lead_off(&ecg));

    ecg.raw_counts = -1;
    PC_TEST_ASSERT_EQ_INT(PC_ERR_INVALID_STATE, pc_ecg_sample_validate(&ecg));

    ecg.raw_counts = 2048;
    ecg.millivolts = NAN;
    PC_TEST_ASSERT_EQ_INT(PC_ERR_INVALID_STATE, pc_ecg_sample_validate(&ecg));
}

static void test_accel_validation(void)
{
    pc_accel_sample_t accel;
    pc_accel_sample_init(&accel);

    PC_TEST_ASSERT_EQ_INT(PC_ERR_INVALID_ARG, pc_accel_sample_validate(NULL));
    PC_TEST_ASSERT_EQ_INT(PC_ERR_INVALID_STATE, pc_accel_sample_validate(&accel));

    accel.source = PC_SOURCE_MOCK_ACCEL;
    accel.az_g = 1.0f;
    accel.temp_c = 34.0f;
    PC_TEST_ASSERT_EQ_INT(PC_OK, pc_accel_sample_validate(&accel));

    accel.gyro_valid = true;
    accel.gx_dps = INFINITY;
    PC_TEST_ASSERT_EQ_INT(PC_ERR_INVALID_STATE, pc_accel_sample_validate(&accel));

    accel.gx_dps = 1.0f;
    accel.temp_c = NAN;
    PC_TEST_ASSERT_EQ_INT(PC_ERR_INVALID_STATE, pc_accel_sample_validate(&accel));
}

static void test_sensor_frame_validation_and_skew(void)
{
    pc_sensor_frame_t frame;
    pc_sensor_frame_init(&frame, 10000U, 7U);

    PC_TEST_ASSERT_EQ_U64(10000U, frame.frame_timestamp_us);
    PC_TEST_ASSERT_EQ_INT(7, frame.frame_sequence);
    PC_TEST_ASSERT_EQ_INT(PC_OK, pc_sensor_frame_validate(&frame));
    PC_TEST_ASSERT_EQ_U64(0U, pc_sensor_frame_time_delta_us(&frame));

    frame.ecg.source = PC_SOURCE_MOCK_ECG;
    frame.ecg.timestamp_us = 10000U;
    frame.ecg.raw_counts = 2048;
    frame.ecg.millivolts = 1650.0f;
    frame.ecg_valid = true;

    frame.accel.source = PC_SOURCE_MOCK_ACCEL;
    frame.accel.timestamp_us = 10450U;
    frame.accel.az_g = 1.0f;
    frame.accel_valid = true;

    PC_TEST_ASSERT_EQ_INT(PC_OK, pc_sensor_frame_validate(&frame));
    PC_TEST_ASSERT_EQ_U64(450U, pc_sensor_frame_time_delta_us(&frame));

    frame.accel.timestamp_us = 9800U;
    PC_TEST_ASSERT_EQ_U64(200U, pc_sensor_frame_time_delta_us(&frame));
}

int main(void)
{
    PC_RUN_TEST(test_status_and_source_strings);
    PC_RUN_TEST(test_ecg_validation_and_lead_off);
    PC_RUN_TEST(test_accel_validation);
    PC_RUN_TEST(test_sensor_frame_validation_and_skew);
    PC_TEST_SUMMARY();
    return PC_TEST_EXIT_CODE();
}
