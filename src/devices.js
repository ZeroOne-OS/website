// Optional extra facts about a device. The device list itself comes from the OTA feed
// (info/device-info.json), so a new official device shows up without an entry here.
//
// chipset   shown under the device name
// firmware  the firmware shipped inside the ROM zip; leave it out when the zip has none
export const DEVICE_EXTRA = {
  onyx: { chipset: 'Snapdragon 8s Gen 4', firmware: 'HyperOS 4 Global (OS4.0.2.0.XOLMIXM)' },
  garnet: { chipset: 'Snapdragon 7s Gen 2' },
};
