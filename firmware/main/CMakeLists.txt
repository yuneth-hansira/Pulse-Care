idf_component_register(
    SRCS "main.c"
    INCLUDE_DIRS "."
    REQUIRES sensor_types ad8232 mpu6050 mock_providers
)
