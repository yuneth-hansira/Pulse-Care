#include "ad8232.h"
#include "test_harness.h"

typedef struct {
    int init_calls;
    int deinit_calls;
    bool lo_plus;
    bool lo_minus;
} fake_ad8232_state_t;

static pc_status_t fake_init(void *ctx, const pc_ad8232_config_t *cfg)
{
    (void)cfg;
    ((fake_ad8232_state_t *)ctx)->init_calls++;
    return PC_OK;
}

static pc_status_t fake_deinit(void *ctx)
{
    ((fake_ad8232_state_t *)ctx)->deinit_calls++;
    return PC_OK;
}

static pc_status_t fake_read(void *ctx, pc_timestamp_us_t ts, pc_ecg_sample_t *out)
{
    fake_ad8232_state_t *st = (fake_ad8232_state_t *)ctx;
    out->timestamp_us = ts;
    out->sequence = 1U;
    out->raw_counts = 2000;
    out->millivolts = 1611.0f;
    out->lead_off_pos = st->lo_plus;
    out->lead_off_neg = st->lo_minus;
    out->source = PC_SOURCE_AD8232_HW;
    return PC_OK;
}

static pc_status_t fake_lead_off(void *ctx, bool *out_pos, bool *out_neg)
{
    fake_ad8232_state_t *st = (fake_ad8232_state_t *)ctx;
    *out_pos = st->lo_plus;
    *out_neg = st->lo_minus;
    return PC_OK;
}

static void test_ad8232_default_config(void)
{
    pc_ad8232_config_t cfg = pc_ad8232_default_config();
    PC_TEST_ASSERT_EQ_INT(PC_AD8232_DEFAULT_ADC_GPIO, cfg.adc_gpio);
    PC_TEST_ASSERT_EQ_INT(PC_AD8232_DEFAULT_LO_PLUS_GPIO, cfg.lo_plus_gpio);
    PC_TEST_ASSERT_EQ_INT(PC_AD8232_DEFAULT_LO_MINUS_GPIO, cfg.lo_minus_gpio);
    PC_TEST_ASSERT_EQ_INT(PC_AD8232_DEFAULT_SAMPLE_RATE_HZ, cfg.sample_rate_hz);
    PC_TEST_ASSERT_EQ_INT(PC_AD8232_DEFAULT_ADC_MAX_COUNTS, cfg.adc_max_counts);
}

static void test_ad8232_hw_stub_returns_not_supported(void)
{
    pc_ad8232_t dev = {0};
    pc_ad8232_config_t cfg = pc_ad8232_default_config();
    PC_TEST_ASSERT_EQ_INT(PC_ERR_NOT_SUPPORTED,
                          pc_ad8232_init(&dev, pc_ad8232_hw_ops(), NULL, &cfg));
    PC_TEST_ASSERT(!dev.initialized);
}

static void test_ad8232_lifecycle_and_validation(void)
{
    static const pc_ad8232_ops_t ops = {
        .init = fake_init,
        .deinit = fake_deinit,
        .read_sample = fake_read,
        .read_lead_off = fake_lead_off,
    };
    fake_ad8232_state_t state = {0, 0, true, false};
    pc_ad8232_t dev = {0};
    pc_ad8232_config_t cfg = pc_ad8232_default_config();
    pc_ecg_sample_t sample;
    bool lo_p = false;
    bool lo_n = false;

    PC_TEST_ASSERT_EQ_INT(PC_ERR_NOT_INIT, pc_ad8232_read_sample(&dev, 0U, &sample));
    PC_TEST_ASSERT_EQ_INT(PC_ERR_INVALID_ARG, pc_ad8232_init(NULL, &ops, &state, &cfg));

    cfg.sample_rate_hz = 0U;
    PC_TEST_ASSERT_EQ_INT(PC_ERR_INVALID_ARG, pc_ad8232_init(&dev, &ops, &state, &cfg));

    cfg = pc_ad8232_default_config();
    PC_TEST_ASSERT_EQ_INT(PC_OK, pc_ad8232_init(&dev, &ops, &state, &cfg));
    PC_TEST_ASSERT_EQ_INT(1, state.init_calls);
    PC_TEST_ASSERT_EQ_INT(PC_ERR_ALREADY_INIT, pc_ad8232_init(&dev, &ops, &state, &cfg));

    PC_TEST_ASSERT_EQ_INT(PC_OK, pc_ad8232_read_sample(&dev, 1234U, &sample));
    PC_TEST_ASSERT_EQ_U64(1234U, sample.timestamp_us);
    PC_TEST_ASSERT_EQ_INT(2000, sample.raw_counts);
    PC_TEST_ASSERT(sample.lead_off_pos);

    PC_TEST_ASSERT_EQ_INT(PC_OK, pc_ad8232_read_lead_off(&dev, &lo_p, &lo_n));
    PC_TEST_ASSERT(lo_p && !lo_n);

    PC_TEST_ASSERT_EQ_INT(PC_OK, pc_ad8232_deinit(&dev));
    PC_TEST_ASSERT_EQ_INT(1, state.deinit_calls);
    PC_TEST_ASSERT_EQ_INT(PC_ERR_NOT_INIT, pc_ad8232_deinit(&dev));
}

int main(void)
{
    PC_RUN_TEST(test_ad8232_default_config);
    PC_RUN_TEST(test_ad8232_hw_stub_returns_not_supported);
    PC_RUN_TEST(test_ad8232_lifecycle_and_validation);
    PC_TEST_SUMMARY();
    return PC_TEST_EXIT_CODE();
}
