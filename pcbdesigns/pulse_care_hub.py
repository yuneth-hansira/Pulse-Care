"""
Pulse-Care Wearable Health Monitor - Central Hub PCB (SKiDL Netlist Script)
Target: Dual-ESP32 Modular Hub (~100 x 80 mm)

Key Safety Rules:
  - J_MPU_USB & J_MAX_USB carry 3.3V I2C ONLY (NO 5V USB power!)
  - AD8232 ECG uses 5-pin JST-XH + 5-core shielded cable (shield -> Hub GND only)
  - Do NOT tie clean external 3.3V LDO (v33) to ESP32 DevKit 3V3 pins
    (both DevKits regulate 3.3V internally from 5V/VIN)
  - J_CHG_USB feeds an external 2S (8.4V) USB-C charger module (J_CHG_MOD),
    NOT directly to the 7.4V Li-Ion pack
  - Check your exact 4G module UART logic level (3.3V vs 1.8V) before wiring TX/RX
  - Footprint names below are standard KiCad defaults; verify library names
    in your installed KiCad version before importing the netlist.
"""

from skidl import Part, Net, generate_netlist, ERC

# ---------------------------------------------------------------------------
# 1. POWER & SIGNAL NETS
# ---------------------------------------------------------------------------
vbat_raw   = Net("VBAT_7V4_RAW")     # Direct from XT30 battery pack (2S BMS)
vbat_sw    = Net("VBAT_7V4_SW")      # After main power switch
vbat_fused = Net("VBAT_7V4_FUSED")   # After 4A fuse -> 5V buck input
v5         = Net("+5V")              # Main 5V / 3A buck rail
v33        = Net("+3V3_CLEAN")       # Dedicated clean 3.3V LDO rail (sensors only)
gnd        = Net("GND")              # Common star ground

# Optional USB-C charger input -> external 2S charging module
chg_5v_in  = Net("CHG_USB_5V")

# I2C bus (ESP32 DevKit V1 -> parallel USB-A ports, 3.3V @ 100 kHz in firmware)
sda        = Net("I2C_SDA")
scl        = Net("I2C_SCL")

# AD8232 ECG (analog + leads-off)
ecg_out    = Net("ECG_OUT")
ecg_lo_p   = Net("ECG_LO_P")
ecg_lo_n   = Net("ECG_LO_N")

# Optional BP Module (5V UART -> ESP32 #1 Serial2)
bp_tx_mcu  = Net("BP_TX_FROM_ESP1")
bp_rx_mcu  = Net("BP_RX_TO_ESP1")

# Inter-ESP32 UART link (ESP32 DevKit V1 <-> ESP32-S3)
link_e1_to_s3 = Net("UART_ESP1_TO_S3")
link_s3_to_e1 = Net("UART_S3_TO_ESP1")

# INMP441 I2S Collar Mic (ESP32-S3)
i2s_sck    = Net("I2S_SCK")
i2s_ws     = Net("I2S_WS")
i2s_sd     = Net("I2S_SD")

# MicroSD SPI (ESP32-S3)
sd_cs      = Net("SD_CS")
sd_mosi    = Net("SD_MOSI")
sd_sck     = Net("SD_SCK")
sd_miso    = Net("SD_MISO")

# 4G LTE Module (SIM7600E / A7670E -> ESP32-S3)
lte_tx_mcu = Net("LTE_TX_FROM_S3")
lte_rx_mcu = Net("LTE_RX_TO_S3")
lte_pwrkey = Net("LTE_PWRKEY")
spk_p      = Net("SPK_P")
spk_n      = Net("SPK_N")

# Alerts & SOS Button (ESP32 #1)
bz_ctrl    = Net("BUZZER_CTRL")
bz_base    = Net("BUZZER_BASE")
bz_neg     = Net("BUZZER_NEG")
sos_btn    = Net("SOS_BTN")


# ---------------------------------------------------------------------------
# 2. MAIN CONTROLLERS (REMOVABLE 2.54 mm FEMALE HEADER SOCKETS)
# ---------------------------------------------------------------------------
# ESP32 DevKit V1 (30-pin), USB port facing BOTTOM:
#   Left (1..15 top->bottom): EN, VP(36), VN(39), 34, 35, 32, 33, 25, 26, 27, 14, 12, 13, GND, VIN
#   Right (1..15 top->bottom): 23, 22, TX0(1), RX0(3), 21, 19, 18, 5, TX2(17), RX2(16), 4, 2, 15, GND, 3V3
esp1_l = Part("Connector_Generic", "Conn_01x15", ref="J_ESP1_L",
              footprint="Connector_PinSocket_2.54mm:PinSocket_1x15_P2.54mm_Vertical")
esp1_r = Part("Connector_Generic", "Conn_01x15", ref="J_ESP1_R",
              footprint="Connector_PinSocket_2.54mm:PinSocket_1x15_P2.54mm_Vertical")

# ESP32-S3-DevKitC-1 (44-pin, e.g. ESP32-S3-N16R8), USB port facing BOTTOM (verify exact clone silkscreen!):
#   Left J1 (1..22): 3V3, 3V3, RST, 4, 5, 6, 7, 15, 16, 17, 18, 8, 3, 46, 9, 10, 11, 12, 13, 14, 5V, GND
#   Right J3 (1..22): GND, 43, 44, 1, 2, 42, 41, 40, 39, 38, 37, 36, 35, 0, 45, 48, 47, 21, 20, 19, GND, GND
esp2_l = Part("Connector_Generic", "Conn_01x22", ref="J_ESP2_L",
              footprint="Connector_PinSocket_2.54mm:PinSocket_1x22_P2.54mm_Vertical")
esp2_r = Part("Connector_Generic", "Conn_01x22", ref="J_ESP2_R",
              footprint="Connector_PinSocket_2.54mm:PinSocket_1x22_P2.54mm_Vertical")


# ---------------------------------------------------------------------------
# 3. POWER INPUT, SWITCH, FUSE, 5V BUCK, 3.3V LDO & CHARGING INTERFACE
# ---------------------------------------------------------------------------
# XT30 Male on Hub PCB (Battery side uses XT30 Female)
j_bat = Part("Connector_Generic", "Conn_01x02", ref="J_BAT",
             value="XT30_M_7.4V_2S",
             footprint="Connector_AMASS:AMASS_XT30PW-M_1x02_P2.50mm_Horizontal")

# Main Power Switch header (>= 3A switch wired externally in series)
j_sw = Part("Connector_Generic", "Conn_01x02", ref="J_SW",
            value="POWER_SW_3A",
            footprint="Connector_JST:JST_XH_B2B-XH-A_1x02_P2.50mm_Vertical")

# 4A Fuse
f1 = Part("Device", "Fuse", ref="F1", value="4A",
          footprint="Fuse:Fuse_1812_4532Metric")

# 5V / 3A Buck Converter Module socket (4-pin: 1=IN+, 2=IN-, 3=OUT-, 4=OUT+)
u_buck = Part("Connector_Generic", "Conn_01x04", ref="U_BUCK",
              value="BUCK_5V_3A",
              footprint="Connector_PinSocket_2.54mm:PinSocket_1x04_P2.54mm_Vertical")

# Clean 3.3V LDO (AMS1117-3.3 SOT-223: 1=GND, 2=VOUT, 3=VIN)
u_ldo = Part("Regulator_Linear", "AMS1117-3.3", ref="U_LDO",
             value="AMS1117-3.3",
             footprint="Package_TO_SOT_SMD:SOT-223-3_TabPin2")

# Optional USB-C Female (5V CHARGE ONLY) -> external 2S (8.4V) charger module
# Uses real USB_C_Receptacle_USB2.0_16P symbol so pad names (A1/B12/A4/B9/SH) match HRO_TYPE-C-31-M-12!
# CC1 & CC2 have 5.1k Rd pull-down resistors (R4, R5) to GND so USB-C to USB-C chargers output 5V.
j_chg_usb = Part("Connector", "USB_C_Receptacle_USB2.0_16P", ref="J_CHG_USB",
                 value="USBC_5V_CHG_ONLY",
                 footprint="Connector_USB:USB_C_Receptacle_HRO_TYPE-C-31-M-12")
j_chg_mod = Part("Connector_Generic", "Conn_01x04", ref="J_CHG_MOD",
                 value="2S_8.4V_CHG_MODULE",
                 footprint="Connector_PinSocket_2.54mm:PinSocket_1x04_P2.54mm_Vertical")


# ---------------------------------------------------------------------------
# 4. MODULAR SENSOR & PERIPHERAL PORTS
# ---------------------------------------------------------------------------
# 2x USB-A Female ports (3.3V I2C ONLY — NOT USB 5V!)
# Uses real Connector:USB_A symbol so pads (1=VBUS, 2=D-, 3=D+, 4=GND, SH=Shield) match Molex 67643!
j_mpu = Part("Connector", "USB_A", ref="J_MPU_USB",
             value="USB_A_MPU6050_3V3",
             footprint="Connector_USB:USB_A_Molex_67643_Horizontal")
j_max = Part("Connector", "USB_A", ref="J_MAX_USB",
             value="USB_A_MAX30102_3V3",
             footprint="Connector_USB:USB_A_Molex_67643_Horizontal")

# AD8232 ECG — 5-pin JST-XH (1=3.3V, 2=GND+shield, 3=OUT, 4=LO+, 5=LO-)
j_ecg = Part("Connector_Generic", "Conn_01x05", ref="J_AD8232",
             value="AD8232_5P_SHIELDED",
             footprint="Connector_JST:JST_XH_S5B-XH-A_1x05_P2.50mm_Horizontal")

# INMP441 Collar Mic — 5-pin JST-XH (tie L/R to GND on mic board)
# 1=3.3V, 2=GND, 3=SCK, 4=WS, 5=SD
j_mic = Part("Connector_Generic", "Conn_01x05", ref="J_INMP441",
             value="INMP441_5P",
             footprint="Connector_JST:JST_XH_S5B-XH-A_1x05_P2.50mm_Horizontal")

# Blood Pressure Module (optional, 5V UART) — 1=5V, 2=GND, 3=BP_TX(to MCU RX), 4=BP_RX(from MCU TX)
j_bp = Part("Connector_Generic", "Conn_01x04", ref="J_BP_MOD",
            value="BP_5V_UART_4P",
            footprint="Connector_JST:JST_XH_S4B-XH-A_1x04_P2.50mm_Horizontal")

# Collar Speaker (2-pin JST-XH) — from 4G module voice audio out
j_spk = Part("Connector_Generic", "Conn_01x02", ref="J_SPK",
             value="SPK_2P",
             footprint="Connector_JST:JST_XH_S2B-XH-A_1x02_P2.50mm_Horizontal")

# Optional SOS Emergency Push Button (2-pin JST-XH, active LOW)
j_sos = Part("Connector_Generic", "Conn_01x02", ref="J_SOS",
             value="SOS_BTN_2P",
             footprint="Connector_JST:JST_XH_S2B-XH-A_1x02_P2.50mm_Horizontal")

# MicroSD SPI Module socket (standard HW-125 6-pin: 1=GND, 2=VCC(5V), 3=MISO, 4=MOSI, 5=SCK, 6=CS)
# Standard HW-125 adapter has built-in 3.3V reg -> feed 5V on pin 2; bare 3.3V module -> move pin 2 to v33!
j_sd = Part("Connector_Generic", "Conn_01x06", ref="J_MICROSD",
            value="MICROSD_SPI_6P",
            footprint="Connector_PinSocket_2.54mm:PinSocket_1x06_P2.54mm_Vertical")

# 4G LTE Module header (SIM7600E / A7670E) — verify exact board pin order!
# 1=5V, 2=GND, 3=TXD(to S3 RX), 4=RXD(from S3 TX), 5=PWRKEY, 6=SPK+, 7=SPK-, 8=NC/RST
j_lte = Part("Connector_Generic", "Conn_01x08", ref="J_4G_LTE",
             value="SIM7600E_A7670E",
             footprint="Connector_PinSocket_2.54mm:PinSocket_2x04_P2.54mm_Vertical")


# ---------------------------------------------------------------------------
# 5. BUZZER DRIVER, DECOUPLING CAPS & OPTIONAL I2C PULL-UPS
# ---------------------------------------------------------------------------
bz1 = Part("Device", "Buzzer", ref="BZ1", value="PASSIVE_PIEZO",
           footprint="Buzzer_Beeper:Buzzer_12x9.5RM7.6")
# Q_NPN (KiCad 10 Device library) mapped to TO-92_Inline EBC pads (1=E, 2=B, 3=C for S8050; verify for 2N2222!)
q1  = Part("Device", "Q_NPN", ref="Q1", value="S8050_or_2N2222",
           footprint="Package_TO_SOT_THT:TO-92_Inline")
q1["E"].num = "1"
q1["B"].num = "2"
q1["C"].num = "3"
r3  = Part("Device", "R", ref="R3", value="1k",
           footprint="Resistor_SMD:R_0805_2012Metric")
d1  = Part("Device", "D", ref="D1", value="1N4148",
           footprint="Diode_SMD:D_SOD-123")

# Bulk capacitor right next to 4G module 5V input (stops brownouts during TX spikes)
c_bulk = Part("Device", "C_Polarized", ref="C_BULK", value="1000uF_10V",
              footprint="Capacitor_THT:CP_Radial_D8.0mm_P3.50mm")

# LDO & power rail decoupling capacitors
c_ldo_in  = Part("Device", "C", ref="C1", value="10uF",  footprint="Capacitor_SMD:C_0805_2012Metric")
c_ldo_out = Part("Device", "C", ref="C2", value="22uF",  footprint="Capacitor_SMD:C_0805_2012Metric")
c_v33_hf  = Part("Device", "C", ref="C3", value="100nF", footprint="Capacitor_SMD:C_0805_2012Metric")
c_v5_hf   = Part("Device", "C", ref="C4", value="100nF", footprint="Capacitor_SMD:C_0805_2012Metric")

# Optional I2C pull-ups (Leave DNP if MPU6050 & MAX30102 modules already have pull-ups!)
r_sda = Part("Device", "R", ref="R1", value="4.7k_DNP", footprint="Resistor_SMD:R_0805_2012Metric")
r_scl = Part("Device", "R", ref="R2", value="4.7k_DNP", footprint="Resistor_SMD:R_0805_2012Metric")

# USB-C CC1/CC2 5.1k pull-down resistors (required for USB-C to USB-C chargers to output 5V)
r_cc1 = Part("Device", "R", ref="R4", value="5.1k", footprint="Resistor_SMD:R_0805_2012Metric")
r_cc2 = Part("Device", "R", ref="R5", value="5.1k", footprint="Resistor_SMD:R_0805_2012Metric")


# ---------------------------------------------------------------------------
# 6. NET CONNECTIONS
# ---------------------------------------------------------------------------
# Power Input Path: XT30 -> Switch -> 4A Fuse -> 5V/3A Buck -> 3.3V LDO
# AMASS_XT30PW-M footprint: Pin 2 = '+' (+7.4V), Pin 1 = '-' (GND)
vbat_raw   += j_bat[2], j_sw[1]    # Pin 2 (+) = +7.4V battery positive
gnd        += j_bat[1]             # Pin 1 (-) = GND
vbat_sw    += j_sw[2], f1[1]
vbat_fused += f1[2], u_buck[1]
gnd        += u_buck[2], u_buck[3]
v5         += u_buck[4]

# Charging USB-C -> External 2S Charger Module (1=5V_IN, 2=GND, 3=BAT+, 4=BAT-)
chg_5v_in  += j_chg_usb["VBUS"], j_chg_mod[1]
gnd        += j_chg_usb["GND"], j_chg_usb["SHIELD"], j_chg_mod[2], j_chg_mod[4]
vbat_raw   += j_chg_mod[3]
usb_cc1     = Net("USB_CC1")
usb_cc2     = Net("USB_CC2")
usb_cc1    += j_chg_usb["CC1"], r_cc1[1]
usb_cc2    += j_chg_usb["CC2"], r_cc2[1]
gnd        += r_cc1[2], r_cc2[2]

# Clean 3.3V LDO (AMS1117-3.3: 1=GND, 2=VOUT, 3=VIN)
v5         += u_ldo[3], c_ldo_in[1], c_v5_hf[1]
v33        += u_ldo[2], c_ldo_out[1], c_v33_hf[1]
gnd        += u_ldo[1], c_ldo_in[2], c_ldo_out[2], c_v33_hf[2], c_v5_hf[2]

# 5V Power Distribution (DevKits regulate their own 3.3V!)
# J_MICROSD (HW-125): Pin 1 = GND, Pin 2 = +5V (VCC)
v5         += esp1_l[15], esp2_l[21], j_lte[1], c_bulk[1], j_bp[1], j_sd[2], bz1[1], d1[1]
gnd        += esp1_l[14], esp1_r[14], esp2_l[22], esp2_r[1], esp2_r[21], esp2_r[22]
gnd        += c_bulk[2], j_lte[2], j_bp[2], j_sd[1]

# 3.3V Clean Sensor Power & I2C Bus (Parallel USB-A Ports)
v33        += j_mpu["VBUS"], j_max["VBUS"], j_ecg[1], j_mic[1], r_sda[1], r_scl[1]
sda        += esp1_r[5], j_mpu["D-"], j_max["D-"], r_sda[2]    # GPIO 21
scl        += esp1_r[2], j_mpu["D+"], j_max["D+"], r_scl[2]    # GPIO 22
gnd        += j_mpu["GND"], j_mpu["SH"], j_max["GND"], j_max["SH"]  # SH = Cable shield at Hub end

# AD8232 ECG (5-pin JST-XH -> ESP32 DevKit V1 ADC1 & Digital GPIOs)
gnd        += j_ecg[2]                                   # Connect cable shield here (Hub end only)
ecg_out    += esp1_l[4], j_ecg[3]                        # GPIO 34 (ADC1_CH6, input-only)
ecg_lo_p   += esp1_l[6], j_ecg[4]                        # GPIO 32
ecg_lo_n   += esp1_l[7], j_ecg[5]                        # GPIO 33

# Optional BP Module (5V UART -> ESP32 DevKit V1 Serial2)
bp_rx_mcu  += esp1_r[10], j_bp[3]                        # GPIO 16 (RX2) <- BP TX
bp_tx_mcu  += esp1_r[9],  j_bp[4]                        # GPIO 17 (TX2) -> BP RX

# Inter-ESP32 UART Link
link_e1_to_s3 += esp1_l[9], esp2_l[11]                   # ESP1 GPIO 26 (TX) -> S3 GPIO 18 (RX)
link_s3_to_e1 += esp1_l[8], esp2_l[10]                   # ESP1 GPIO 25 (RX) <- S3 GPIO 17 (TX)

# INMP441 Collar Mic (I2S -> ESP32-S3)
gnd        += j_mic[2]
i2s_sck    += esp2_l[4], j_mic[3]                        # S3 GPIO 4
i2s_ws     += esp2_l[5], j_mic[4]                        # S3 GPIO 5
i2s_sd     += esp2_l[6], j_mic[5]                        # S3 GPIO 6

# MicroSD SPI (ESP32-S3)
sd_miso    += esp2_l[19], j_sd[3]                        # S3 GPIO 13
sd_mosi    += esp2_l[17], j_sd[4]                        # S3 GPIO 11
sd_sck     += esp2_l[18], j_sd[5]                        # S3 GPIO 12
sd_cs      += esp2_l[16], j_sd[6]                        # S3 GPIO 10

# 4G LTE Module & Collar Speaker (ESP32-S3)
lte_rx_mcu += esp2_l[9], j_lte[3]                        # S3 GPIO 16 (RX) <- LTE TXD
lte_tx_mcu += esp2_l[8], j_lte[4]                        # S3 GPIO 15 (TX) -> LTE RXD
lte_pwrkey += esp2_l[7], j_lte[5]                        # S3 GPIO 7
spk_p      += j_lte[6],  j_spk[1]
spk_n      += j_lte[7],  j_spk[2]

# Buzzer NPN Driver (ESP32 #1 GPIO 27) & Flyback Diode
bz_ctrl    += esp1_l[10], r3[1]                          # GPIO 27
bz_base    += r3[2], q1["B"]                             # Base
bz_neg     += q1["C"], bz1[2], d1[2]                     # Collector (D1 anode=2, cathode=1 to +5V)
gnd        += q1["E"]                                    # Emitter

# SOS Push Button (ESP32 #1 GPIO 14, internal INPUT_PULLUP)
sos_btn    += esp1_l[11], j_sos[1]                       # GPIO 14
gnd        += j_sos[2]


# ---------------------------------------------------------------------------
# 7. RUN ERC & GENERATE KICAD NETLIST
# ---------------------------------------------------------------------------
if __name__ == "__main__":
    ERC()
    generate_netlist(file_="pulse_care_hub.net")
    print("Generated pulse_care_hub.net successfully.")
