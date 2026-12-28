cmake_minimum_required(VERSION 3.16)

# Target classic ESP32 (esp32) by default when not overridden by idf.py set-target.
if(NOT DEFINED IDF_TARGET)
    set(IDF_TARGET "esp32")
endif()

include($ENV{IDF_PATH}/tools/cmake/project.cmake)
project(pulse_care_firmware)
