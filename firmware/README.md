# Pulse Care — ESP32 Firmware (ESP-IDF)

ESP-IDF project skeleton targeting the classic **ESP32** (`esp32`).

## Requirements

- **For target ESP32 builds:** ESP-IDF v5.x (with `xtensa-esp32-elf-gcc` and `idf.py` activated in your shell).
- **For host unit tests & smoke build:** CMake >= 3.16 and a C11 compiler (`gcc` or `clang`). No physical hardware or ESP-IDF installation is required.

## Building for Classic ESP32 (ESP-IDF)

```bash
cd firmware
idf.py set-target esp32
idf.py build
```

Default configuration in `sdkconfig.defaults` enables **mock sensor mode** (`CONFIG_PC_USE_MOCK_SENSORS=y`) so firmware can initialize and log deterministic timestamped ECG and accelerometer frames without physical hardware attached.

To customize pins, sampling period, or sensor source:

```bash
idf.py menuconfig
# Navigate to: Pulse Care Configuration
```

## Running Host Unit Tests (No Hardware / No ESP-IDF)

```bash
cd firmware/tests
cmake -S . -B build -G "MinGW Makefiles"   # or default generator on Linux/macOS/WSL
cmake --build build
ctest --test-dir build --output-on-failure
```

Or compile and run each test target directly with GCC (from the repository root):

```bash
mkdir -p firmware/tests/build
for test in test_sensor_types test_ad8232_interface test_mpu6050_interface test_mock_providers; do
  gcc -std=c11 -Wall -Wextra -Werror \
    -Ifirmware/components/sensor_types/include \
    -Ifirmware/components/ad8232/include \
    -Ifirmware/components/mpu6050/include \
    -Ifirmware/components/mock_providers/include \
    -Ifirmware/tests \
    firmware/components/sensor_types/sensor_types.c \
    firmware/components/ad8232/ad8232.c \
    firmware/components/mpu6050/mpu6050.c \
    firmware/components/mock_providers/mock_providers.c \
    "firmware/tests/${test}.c" \
    -lm -o "firmware/tests/build/${test}" && "./firmware/tests/build/${test}"
done
```

## Host Firmware Smoke Test

`firmware/main/main.c` supports compiling on a host machine (when `ESP_PLATFORM` is not defined) to verify the application entry point and mock sampling loop without ESP32 hardware.

## Current Limitations

- Hardware backends (`pc_ad8232_hw_ops()` and `pc_mpu6050_hw_ops()`) are interface stubs returning `PC_ERR_NOT_SUPPORTED` until physical sensor bring-up.
- DSP/ML modules (LMS filter, SQA, R-peak detection, CNN inference, decision engine) are not yet implemented.
