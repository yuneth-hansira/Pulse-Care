#include "ad8232.h"
#include "mock_providers.h"
#include "mpu6050.h"
#include "test_harness.h"

static void test_mock_ecg_waveform_and_monotonic_timestamps(void)
{
    pc_mock_ecg_ctx_t ctx;
    pc_ad8232_t dev = {0};
    pc_ad8232_config_t cfg = pc_ad8232_default_config();

    pc_mock_ecg_default_ctx(&ctx);
    ctx.heart_rate_bpm = 60.0f; /* 1 beat per second for easy phase checks */

    PC_TEST_ASSERT_EQ_INT(PC_OK, pc_ad8232_init(&dev, pc_mock_ecg_ops(), &ctx, &cfg));

    float min_mv = 1e9f;
    float max_mv = -1e9f;
    for (uint32_t i = 0U; i < 250U; ++i) {
        pc_ecg_sample_t s;
        pc_timestamp_us_t ts = (pc_timestamp_us_t)i * 4000U;
        PC_TEST_ASSERT_EQ_INT(PC_OK, pc_ad8232_read_sample(&dev, ts, &s));
        PC_TEST_ASSERT_EQ_U64(ts, s.timestamp_us);
        PC_TEST_ASSERT_EQ_INT((int)i, (int)s.sequence);
        PC_TEST_ASSERT_EQ_INT(PC_SOURCE_MOCK_ECG, s.source);
        PC_TEST_ASSERT(s.raw_counts >= 0 && s.raw_counts <= cfg.adc_max_counts);
        if (s.millivolts < min_mv) {
            min_mv = s.millivolts;
        }
        if (s.millivolts > max_mv) {
            max_mv = s.millivolts;
        }
    }

    /* Confirm synthetic R-wave peak is clearly above baseline. */
    PC_TEST_ASSERT(max_mv > ctx.baseline_mv + 500.0f);
    PC_TEST_ASSERT(min_mv < ctx.baseline_mv);

    /* Reject backwards timestamp. */
    pc_ecg_sample_t back_sample;
    PC_TEST_ASSERT_EQ_INT(PC_ERR_INVALID_ARG,
                          pc_ad8232_read_sample(&dev, 1000U, &back_sample));

    /* Verify lead-off simulation forces baseline output. */
    PC_TEST_ASSERT_EQ_INT(PC_OK, pc_mock_ecg_set_lead_off(&ctx, true, false));
    bool lo_p = false;
    bool lo_n = false;
    PC_TEST_ASSERT_EQ_INT(PC_OK, pc_ad8232_read_lead_off(&dev, &lo_p, &lo_n));
    PC_TEST_ASSERT(lo_p && !lo_n);

    pc_ecg_sample_t lo_sample;
    PC_TEST_ASSERT_EQ_INT(PC_OK, pc_ad8232_read_sample(&dev, 1320000U, &lo_sample));
    PC_TEST_ASSERT(pc_ecg_is_lead_off(&lo_sample));
    PC_TEST_ASSERT_NEAR(ctx.baseline_mv, lo_sample.millivolts, 0.01);

    PC_TEST_ASSERT_EQ_INT(PC_OK, pc_ad8232_deinit(&dev));
}

static void test_mock_accel_deterministic_and_who_am_i(void)
{
    pc_mock_accel_ctx_t ctx;
    pc_mpu6050_t dev = {0};
    pc_mpu6050_config_t cfg = pc_mpu6050_default_config();

    pc_mock_accel_default_ctx(&ctx);
    PC_TEST_ASSERT_EQ_INT(PC_OK, pc_mpu6050_init(&dev, pc_mock_accel_ops(), &ctx, &cfg));

    uint8_t who = 0U;
    PC_TEST_ASSERT_EQ_INT(PC_OK, pc_mpu6050_who_am_i(&dev, &who));
    PC_TEST_ASSERT_EQ_INT(PC_MPU6050_WHO_AM_I_VALUE, who);

    pc_accel_sample_t s0;
    pc_accel_sample_t s1;
    PC_TEST_ASSERT_EQ_INT(PC_OK, pc_mpu6050_read_sample(&dev, 0U, &s0));
    PC_TEST_ASSERT_EQ_INT(PC_OK, pc_mpu6050_read_sample(&dev, 10000U, &s1));

    PC_TEST_ASSERT_EQ_INT(PC_SOURCE_MOCK_ACCEL, s0.source);
    PC_TEST_ASSERT_EQ_INT(0, (int)s0.sequence);
    PC_TEST_ASSERT_EQ_INT(1, (int)s1.sequence);
    PC_TEST_ASSERT(s0.gyro_valid);
    PC_TEST_ASSERT_NEAR(0.0f, s0.ax_g, 0.001);
    PC_TEST_ASSERT_NEAR(1.0f, s0.az_g, 0.001);
    PC_TEST_ASSERT_NEAR(ctx.temp_c, s0.temp_c, 0.001);

    /* Reject backwards timestamp. */
    pc_accel_sample_t back_sample;
    PC_TEST_ASSERT_EQ_INT(PC_ERR_INVALID_ARG,
                          pc_mpu6050_read_sample(&dev, 5000U, &back_sample));

    PC_TEST_ASSERT_EQ_INT(PC_OK, pc_mpu6050_deinit(&dev));
}

int main(void)
{
    PC_RUN_TEST(test_mock_ecg_waveform_and_monotonic_timestamps);
    PC_RUN_TEST(test_mock_accel_deterministic_and_who_am_i);
    PC_TEST_SUMMARY();
    return PC_TEST_EXIT_CODE();
}
