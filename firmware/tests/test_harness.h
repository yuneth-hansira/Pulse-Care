/**
 * @file test_harness.h
 * @brief Lightweight zero-dependency C11 unit test harness for host tests.
 */

#ifndef PC_TEST_HARNESS_H
#define PC_TEST_HARNESS_H

#include <inttypes.h>
#include <math.h>
#include <stdint.h>
#include <stdio.h>
#include <string.h>

typedef struct {
    int total;
    int failed;
    int current_failed;
} pc_test_stats_t;

static pc_test_stats_t g_pc_test_stats = {0, 0, 0};

#define PC_TEST_ASSERT(cond)                                                     \
    do {                                                                         \
        if (!(cond)) {                                                           \
            fprintf(stderr, "  FAIL: %s:%d: assertion failed: %s\n",             \
                    __FILE__, __LINE__, #cond);                                  \
            g_pc_test_stats.current_failed = 1;                                  \
            return;                                                              \
        }                                                                        \
    } while (0)

#define PC_TEST_ASSERT_EQ_INT(expected, actual)                                  \
    do {                                                                         \
        int64_t _e = (int64_t)(expected);                                        \
        int64_t _a = (int64_t)(actual);                                          \
        if (_e != _a) {                                                          \
            fprintf(stderr, "  FAIL: %s:%d: expected %" PRId64 ", got %" PRId64 "\n", \
                    __FILE__, __LINE__, _e, _a);                                 \
            g_pc_test_stats.current_failed = 1;                                  \
            return;                                                              \
        }                                                                        \
    } while (0)

#define PC_TEST_ASSERT_EQ_U64(expected, actual)                                  \
    do {                                                                         \
        uint64_t _e = (uint64_t)(expected);                                      \
        uint64_t _a = (uint64_t)(actual);                                        \
        if (_e != _a) {                                                          \
            fprintf(stderr, "  FAIL: %s:%d: expected %" PRIu64 ", got %" PRIu64 "\n", \
                    __FILE__, __LINE__, _e, _a);                                 \
            g_pc_test_stats.current_failed = 1;                                  \
            return;                                                              \
        }                                                                        \
    } while (0)

#define PC_TEST_ASSERT_NEAR(expected, actual, tol)                               \
    do {                                                                         \
        double _e = (double)(expected);                                          \
        double _a = (double)(actual);                                            \
        double _t = (double)(tol);                                               \
        if (!isfinite(_a) || fabs(_e - _a) > _t) {                               \
            fprintf(stderr, "  FAIL: %s:%d: expected %.6f +/- %.6f, got %.6f\n", \
                    __FILE__, __LINE__, _e, _t, _a);                             \
            g_pc_test_stats.current_failed = 1;                                  \
            return;                                                              \
        }                                                                        \
    } while (0)

#define PC_TEST_ASSERT_STR_EQ(expected, actual)                                  \
    do {                                                                         \
        const char *_e = (expected);                                             \
        const char *_a = (actual);                                               \
        if (_e == NULL || _a == NULL || strcmp(_e, _a) != 0) {                   \
            fprintf(stderr, "  FAIL: %s:%d: expected \"%s\", got \"%s\"\n",      \
                    __FILE__, __LINE__, _e ? _e : "(null)", _a ? _a : "(null)"); \
            g_pc_test_stats.current_failed = 1;                                  \
            return;                                                              \
        }                                                                        \
    } while (0)

#define PC_RUN_TEST(fn)                                                          \
    do {                                                                         \
        g_pc_test_stats.total++;                                                 \
        g_pc_test_stats.current_failed = 0;                                      \
        fn();                                                                    \
        if (g_pc_test_stats.current_failed) {                                    \
            g_pc_test_stats.failed++;                                            \
            printf("[FAIL] %s\n", #fn);                                          \
        } else {                                                                 \
            printf("[PASS] %s\n", #fn);                                          \
        }                                                                        \
    } while (0)

#define PC_TEST_SUMMARY()                                                        \
    do {                                                                         \
        printf("Summary: %d/%d tests passed.\n",                                 \
               g_pc_test_stats.total - g_pc_test_stats.failed,                   \
               g_pc_test_stats.total);                                           \
    } while (0)

#define PC_TEST_EXIT_CODE() (g_pc_test_stats.failed == 0 ? 0 : 1)

#endif /* PC_TEST_HARNESS_H */
