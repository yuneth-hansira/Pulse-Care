idf_component_register(
    SRCS "mock_providers.c"
    INCLUDE_DIRS "include"
    REQUIRES sensor_types ad8232 mpu6050
)
