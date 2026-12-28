# Pulse Care — Architecture & Initial Setup (`Geethma_MLModel`)

This document describes the initial scaffold on the `Geethma_MLModel` branch for the classic **ESP32** firmware and future signal-processing / ML pipeline.

## Scope of Initial Implementation

Included in this phase:

- Modular repository layout (`docs/`, `firmware/`, `ml/`).
- ESP-IDF project configuration targeting the classic **ESP32** (`esp32`).
- Common timestamped sensor data format (`sensor_types`).
- Hardware-agnostic driver interfaces for **AD8232** (ECG) and **MPU6050** (6-axis IMU / accelerometer).
- Deterministic mock ECG and accelerometer data providers implementing those interfaces.
- Basic host-side unit testing infrastructure (`firmware/tests/`).
- Firmware compilation and smoke testing without physical hardware.

Explicitly deferred to later phases:

- LMS adaptive noise cancellation filter.
- Signal Quality Assessment (SQA).
- R-peak detection.
- CNN model training and dataset pipelines.
- Model quantization (e.g., INT8 TFLite Micro).
- Final clinical/alert decision engine.

## Repository Structure

```text
Pulse-Care/
├── .gitignore
├── README.md                              # Preserved root README
├── docs/
│   └── architecture.md                    # This document
├── ml/
│   ├── README.md                          # Placeholder for future ML/DSP work
│   ├── datasets/.gitkeep                  # Datasets excluded via .gitignore
│   └── models/.gitkeep                    # Generated model artifacts excluded
└── firmware/
    ├── README.md                          # ESP-IDF & host test guide
    ├── CMakeLists.txt                     # ESP-IDF top-level project file
    ├── sdkconfig.defaults                 # Classic ESP32 default configuration
    ├── main/
    │   ├── CMakeLists.txt
    │   ├── Kconfig.projbuild              # Sensor source & pin configuration
    │   └── main.c                         # Entry point (ESP-IDF + host smoke mode)
    ├── components/
    │   ├── sensor_types/                  # Common timestamped data structs
    │   ├── ad8232/                        # AD8232 ECG driver interface
    │   ├── mpu6050/                       # MPU6050 IMU driver interface
    │   └── mock_providers/                # Deterministic mock ECG & accel sources
    └── tests/
        ├── CMakeLists.txt                 # Host CMake/CTest configuration
        ├── test_harness.h                 # Zero-dependency C unit test macros
        ├── test_sensor_types.c
        ├── test_ad8232_interface.c
        ├── test_mpu6050_interface.c
        └── test_mock_providers.c
```

## Hardware Pinout Defaults (Aligned with Team Hardware)

Defaults match the team wiring documented on the `mpu5060_1` branch and are configurable via `Kconfig.projbuild` or driver config structs:

| Sensor | Signal | ESP32 GPIO | Interface | Notes |
| :--- | :--- | :--- | :--- | :--- |
| **AD8232** | `OUTPUT` | `GPIO 34` | `ADC1_CH6` | Wi-Fi-safe analog input |
| **AD8232** | `LO+` | `GPIO 32` | Digital Input | Lead-off positive |
| **AD8232** | `LO-` | `GPIO 33` | Digital Input | Lead-off negative |
| **MPU6050** | `SDA` | `GPIO 22` | I2C Data | Default address `0x68` (100 kHz) |
| **MPU6050** | `SCL` | `GPIO 21` | I2C Clock | Shared I2C bus |

> **Note:** On this branch, `MPU6050` defaults to `SDA=GPIO22` and `SCL=GPIO21` to match the existing Pulse Care hardware setup (swapped relative to some generic ESP32 examples).

## Common Timestamped Data Format

All sensor producers emit structs defined in `firmware/components/sensor_types/include/sensor_types.h`:

- `pc_ecg_sample_t`: monotonic `timestamp_us`, `sequence`, `raw_counts`, `millivolts`, `lead_off_pos`, `lead_off_neg`, `source`.
- `pc_accel_sample_t`: monotonic `timestamp_us`, `sequence`, `ax_g`, `ay_g`, `az_g`, optional `gx_dps`/`gy_dps`/`gz_dps`, `temp_c`, `gyro_valid`, `source`.
- `pc_sensor_frame_t`: paired `frame_timestamp_us`, `frame_sequence`, `ecg`, `accel`, `ecg_valid`, `accel_valid`.

## Driver Abstraction Pattern

Both `ad8232` and `mpu6050` expose a small vtable (`ops`) + opaque context (`ctx`):

- **Mock mode (default):** `mock_providers` supplies `pc_mock_ecg_ops()` and `pc_mock_accel_ops()` so the firmware and future DSP/ML stages can run deterministically without physical hardware.
- **Hardware mode (placeholder):** `pc_ad8232_hw_ops()` and `pc_mpu6050_hw_ops()` are declared and currently return `PC_ERR_NOT_SUPPORTED` until physical ESP32 bring-up.
