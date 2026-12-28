cmake_minimum_required(VERSION 3.16)
project(pulse_care_host_tests C)

set(CMAKE_C_STANDARD 11)
set(CMAKE_C_STANDARD_REQUIRED ON)

enable_testing()

set(PC_FW_DIR "${CMAKE_CURRENT_SOURCE_DIR}/..")

add_library(pc_components STATIC
    "${PC_FW_DIR}/components/sensor_types/sensor_types.c"
    "${PC_FW_DIR}/components/ad8232/ad8232.c"
    "${PC_FW_DIR}/components/mpu6050/mpu6050.c"
    "${PC_FW_DIR}/components/mock_providers/mock_providers.c"
)

target_include_directories(pc_components PUBLIC
    "${PC_FW_DIR}/components/sensor_types/include"
    "${PC_FW_DIR}/components/ad8232/include"
    "${PC_FW_DIR}/components/mpu6050/include"
    "${PC_FW_DIR}/components/mock_providers/include"
)

target_compile_options(pc_components PRIVATE -Wall -Wextra -Werror)
if(UNIX)
    target_link_libraries(pc_components PUBLIC m)
endif()

macro(pc_add_unit_test target_name source_file)
    add_executable(${target_name} "${source_file}")
    target_include_directories(${target_name} PRIVATE "${CMAKE_CURRENT_SOURCE_DIR}")
    target_compile_options(${target_name} PRIVATE -Wall -Wextra -Werror)
    target_link_libraries(${target_name} PRIVATE pc_components)
    add_test(NAME ${target_name} COMMAND ${target_name})
endmacro()

pc_add_unit_test(test_sensor_types test_sensor_types.c)
pc_add_unit_test(test_ad8232_interface test_ad8232_interface.c)
pc_add_unit_test(test_mpu6050_interface test_mpu6050_interface.c)
pc_add_unit_test(test_mock_providers test_mock_providers.c)

add_executable(host_firmware_smoke "${PC_FW_DIR}/main/main.c")
target_compile_options(host_firmware_smoke PRIVATE -Wall -Wextra -Werror)
target_link_libraries(host_firmware_smoke PRIVATE pc_components)
add_test(NAME host_firmware_smoke COMMAND host_firmware_smoke)
