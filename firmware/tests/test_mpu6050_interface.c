#include <math.h>

#include "mpu6050.h"
#include "test_harness.h"

typedef struct {
    int init_calls;
    int deinit_calls;
    bool emit_nan_gyro;
} fake_mpu_state_t;

static pc_status_t fake_init(void *ctx, const pc_mpu6050_config_t *cfg)
{
    (void)cfg;
    ((fake_mpu_state_t *)ctx)->init_calls++;
    return PC_OK;
}

static pc_status_t fake_deinit(void *ctx)
{
    ((fake_mpu_state_t *)ctx)->deinit_calls++;
    return PC_OK;
}

static pc_status_t fake_read(void *ctx, pc_timestamp_us_t ts, pc_accel_sample_t *out)
{
    const fake_mpu_state_t *state = (const fake_mpu_state_t *)ctx;
    out->timestamp_us = ts;
    out->sequence = 3U;
    out->ax_g = 0.01f;
    out->ay_g = -0.02f;
    out->az_g = 0.99f;
    out->gx_dps = (state != NULL && state->emit_nan_gyro) ? NAN : 1.25f;
    out->gy_dps = -0.75f;
    out->gz_dps = 0.50f;
    out->gyro_valid = true;
    out->temp_c = 33.5f;
    out->source = PC_SOURCE_MPU6050_HW;
    return PC_OK;
}

static pc_status_t fake_who_am_i(void *ctx, uint8_t *out_id)
{
    (void)ctx;
    *out_id = PC_MPU6050_WHO_AM_I_VALUE;
    return PC_OK;
}

static void test_mpu6050_default_config(void)
{
    pc_mpu6050_config_t cfg = pc_mpu6050_default_config();
    PC_TEST_ASSERT_EQ_INT(PC_MPU6050_DEFAULT_I2C_PORT, cfg.i2c_port);
    PC_TEST_ASSERT_EQ_INT(PC_MPU6050_DEFAULT_SDA_GPIO, cfg.sda_gpio);
    PC_TEST_ASSERT_EQ_INT(PC_MPU6050_DEFAULT_SCL_GPIO, cfg.scl_gpio);
    PC_TEST_ASSERT_EQ_INT(PC_MPU6050_DEFAULT_I2C_ADDR, cfg.i2c_addr);
    PC_TEST_ASSERT_EQ_INT(PC_MPU6050_DEFAULT_I2C_CLK_HZ, cfg.i2c_clk_hz);
}

static void test_mpu6050_hw_stub_returns_not_supported(void)
{
    pc_mpu6050_t dev = {0};
    pc_mpu6050_config_t cfg = pc_mpu6050_default_config();
    PC_TEST_ASSERT_EQ_INT(PC_ERR_NOT_SUPPORTED,
                          pc_mpu6050_init(&dev, pc_mpu6050_hw_ops(), NULL, &cfg));
    PC_TEST_ASSERT(!dev.initialized);
}

static void test_mpu6050_lifecycle_and_validation(void)
{
    static const pc_mpu6050_ops_t ops = {
        .init = fake_init,
        .deinit = fake_deinit,
        .read_sample = fake_read,
        .who_am_i = fake_who_am_i,
    };
    fake_mpu_state_t state = {0, 0, false};
    pc_mpu6050_t dev = {0};
    pc_mpu6050_config_t cfg = pc_mpu6050_default_config();
    pc_accel_sample_t sample;
    uint8_t who_am_i = 0U;

    PC_TEST_ASSERT_EQ_INT(PC_ERR_NOT_INIT, pc_mpu6050_read_sample(&dev, 0U, &sample));

    /* Invalid: SDA == SCL */
    cfg.scl_gpio = cfg.sda_gpio;
    PC_TEST_ASSERT_EQ_INT(PC_ERR_INVALID_ARG, pc_mpu6050_init(&dev, &ops, &state, &cfg));

    /* Invalid: unsupported I2C address */
    cfg = pc_mpu6050_default_config();
    cfg.i2c_addr = 0x50U;
    PC_TEST_ASSERT_EQ_INT(PC_ERR_INVALID_ARG, pc_mpu6050_init(&dev, &ops, &state, &cfg));

    cfg = pc_mpu6050_default_config();
    PC_TEST_ASSERT_EQ_INT(PC_OK, pc_mpu6050_init(&dev, &ops, &state, &cfg));
    PC_TEST_ASSERT_EQ_INT(1, state.init_calls);
    PC_TEST_ASSERT_EQ_INT(PC_ERR_ALREADY_INIT, pc_mpu6050_init(&dev, &ops, &state, &cfg));

    PC_TEST_ASSERT_EQ_INT(PC_OK, pc_mpu6050_who_am_i(&dev, &who_am_i));
    PC_TEST_ASSERT_EQ_INT(PC_MPU6050_WHO_AM_I_VALUE, who_am_i);

    PC_TEST_ASSERT_EQ_INT(PC_OK, pc_mpu6050_read_sample(&dev, 5000U, &sample));
    PC_TEST_ASSERT_EQ_U64(5000U, sample.timestamp_us);
    PC_TEST_ASSERT_NEAR(0.99f, sample.az_g, 0.001);
    PC_TEST_ASSERT(sample.gyro_valid);
    PC_TEST_ASSERT_NEAR(1.25f, sample.gx_dps, 0.001);
    PC_TEST_ASSERT_NEAR(-0.75f, sample.gy_dps, 0.001);
    PC_TEST_ASSERT_NEAR(0.50f, sample.gz_dps, 0.001);

    /* Non-finite gyro values must fail validation when gyro_valid is true */
    state.emit_nan_gyro = true;
    PC_TEST_ASSERT_EQ_INT(PC_ERR_INVALID_STATE, pc_mpu6050_read_sample(&dev, 9000U, &sample));
    state.emit_nan_gyro = false;

    PC_TEST_ASSERT_EQ_INT(PC_OK, pc_mpu6050_deinit(&dev));
    PC_TEST_ASSERT_EQ_INT(1, state.deinit_calls);
    PC_TEST_ASSERT_EQ_INT(PC_ERR_NOT_INIT, pc_mpu6050_deinit(&dev));
}

int main(void)
{
    PC_RUN_TEST(test_mpu6050_default_config);
    PC_RUN_TEST(test_mpu6050_hw_stub_returns_not_supported);
    PC_RUN_TEST(test_mpu6050_lifecycle_and_validation);
    PC_TEST_SUMMARY();
    return PC_TEST_EXIT_CODE();
}
