/**
 * @file mpu6050.c
 * @brief MPU6050 driver interface dispatch and stubbed hardware backend.
 */

#include "mpu6050.h"

#include <string.h>

static bool mpu6050_config_is_valid(const pc_mpu6050_config_t *config)
{
    if (config == NULL) {
        return false;
    }
    if (config->i2c_port < 0 || config->sda_gpio < 0 || config->scl_gpio < 0) {
        return false;
    }
    if (config->sda_gpio == config->scl_gpio) {
        return false;
    }
    if (config->i2c_addr != PC_MPU6050_DEFAULT_I2C_ADDR &&
        config->i2c_addr != PC_MPU6050_ALT_I2C_ADDR) {
        return false;
    }
    if (config->i2c_clk_hz == 0U || config->sample_rate_hz == 0U) {
        return false;
    }
    if ((unsigned int)config->accel_range > (unsigned int)PC_MPU6050_ACCEL_RANGE_16G) {
        return false;
    }
    if ((unsigned int)config->gyro_range > (unsigned int)PC_MPU6050_GYRO_RANGE_2000DPS) {
        return false;
    }
    return true;
}

pc_mpu6050_config_t pc_mpu6050_default_config(void)
{
    pc_mpu6050_config_t cfg = {
        .i2c_port = PC_MPU6050_DEFAULT_I2C_PORT,
        .sda_gpio = PC_MPU6050_DEFAULT_SDA_GPIO,
        .scl_gpio = PC_MPU6050_DEFAULT_SCL_GPIO,
        .i2c_addr = PC_MPU6050_DEFAULT_I2C_ADDR,
        .i2c_clk_hz = PC_MPU6050_DEFAULT_I2C_CLK_HZ,
        .sample_rate_hz = PC_MPU6050_DEFAULT_SAMPLE_RATE_HZ,
        .accel_range = PC_MPU6050_ACCEL_RANGE_2G,
        .gyro_range = PC_MPU6050_GYRO_RANGE_250DPS,
    };
    return cfg;
}

pc_status_t pc_mpu6050_init(pc_mpu6050_t *dev,
                            const pc_mpu6050_ops_t *ops,
                            void *ctx,
                            const pc_mpu6050_config_t *config)
{
    if (dev == NULL || ops == NULL || !mpu6050_config_is_valid(config)) {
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

pc_status_t pc_mpu6050_deinit(pc_mpu6050_t *dev)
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

pc_status_t pc_mpu6050_read_sample(pc_mpu6050_t *dev,
                                   pc_timestamp_us_t timestamp_us,
                                   pc_accel_sample_t *out_sample)
{
    if (dev == NULL || out_sample == NULL) {
        return PC_ERR_INVALID_ARG;
    }
    if (!dev->initialized || dev->ops == NULL || dev->ops->read_sample == NULL) {
        return PC_ERR_NOT_INIT;
    }

    pc_accel_sample_init(out_sample);
    pc_status_t status = dev->ops->read_sample(dev->ctx, timestamp_us, out_sample);
    if (status != PC_OK) {
        return status;
    }
    return pc_accel_sample_validate(out_sample);
}

pc_status_t pc_mpu6050_who_am_i(pc_mpu6050_t *dev, uint8_t *out_id)
{
    if (dev == NULL || out_id == NULL) {
        return PC_ERR_INVALID_ARG;
    }
    if (!dev->initialized || dev->ops == NULL) {
        return PC_ERR_NOT_INIT;
    }
    if (dev->ops->who_am_i == NULL) {
        return PC_ERR_NOT_SUPPORTED;
    }

    return dev->ops->who_am_i(dev->ctx, out_id);
}

/* --------------------------------------------------------------------------
 * Stubbed ESP32 I2C backend (to be implemented during hardware bring-up)
 * -------------------------------------------------------------------------- */

static pc_status_t mpu6050_hw_init_stub(void *ctx, const pc_mpu6050_config_t *config)
{
    (void)ctx;
    (void)config;
    return PC_ERR_NOT_SUPPORTED;
}

static pc_status_t mpu6050_hw_deinit_stub(void *ctx)
{
    (void)ctx;
    return PC_ERR_NOT_SUPPORTED;
}

static pc_status_t mpu6050_hw_read_sample_stub(void *ctx,
                                               pc_timestamp_us_t timestamp_us,
                                               pc_accel_sample_t *out_sample)
{
    (void)ctx;
    (void)timestamp_us;
    (void)out_sample;
    return PC_ERR_NOT_SUPPORTED;
}

static pc_status_t mpu6050_hw_who_am_i_stub(void *ctx, uint8_t *out_id)
{
    (void)ctx;
    (void)out_id;
    return PC_ERR_NOT_SUPPORTED;
}

const pc_mpu6050_ops_t *pc_mpu6050_hw_ops(void)
{
    static const pc_mpu6050_ops_t s_hw_ops = {
        .init = mpu6050_hw_init_stub,
        .deinit = mpu6050_hw_deinit_stub,
        .read_sample = mpu6050_hw_read_sample_stub,
        .who_am_i = mpu6050_hw_who_am_i_stub,
    };
    return &s_hw_ops;
}
