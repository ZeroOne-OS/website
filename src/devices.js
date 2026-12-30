// Optional extra facts about a device. The device list itself comes from the OTA feed
// (info/device-info.json), so a new official device shows up without an entry here.
//
// chipset   shown under the device name
// firmware  the firmware shipped inside the ROM zip; leave it out when the zip has none
export const DEVICE_EXTRA = {
  onyx: { chipset: 'Snapdragon 8s Gen 4', firmware: 'HyperOS 4 Global (OS4.0.2.0.XOLMIXM)' },
  garnet: { chipset: 'Snapdragon 7s Gen 2' },
};

/**
 * Brands on the download page, in this order, with the series of each. A phone is sorted by its name
 * in the feed: the first pattern that fits wins. A brand without phones is shown as "No phones yet",
 * and a brand that is missing here gets its own card, named after the first word of the phone.
 */
export const BRANDS = [
  { id: 'xiaomi', name: 'Xiaomi', series: [['Redmi', /^(xiaomi )?redmi\b/i], ['POCO', /^(xiaomi )?poco\b/i], ['Xiaomi', /^(xiaomi|mi)\b/i]] },
  { id: 'samsung', name: 'Samsung', series: [
    ['Galaxy S', /^(samsung )?galaxy s\d/i], ['Galaxy Z', /^(samsung )?galaxy z\b/i], ['Galaxy A', /^(samsung )?galaxy a\d/i],
    ['Galaxy Note', /^(samsung )?galaxy note/i], ['Galaxy', /^(samsung|galaxy)\b/i],
  ] },
  { id: 'google', name: 'Google', series: [['Pixel', /^(google )?pixel\b/i], ['Google', /^google\b/i]] },
];

const placeOf = (name) => {
  for (const b of BRANDS) {
    const s = b.series.find(([, re]) => re.test(name));
    if (s) return { id: b.id, brand: b.name, series: s[0] };
  }
  return null;
};

/**
 * The names a device is sold under, each with its brand and series. One build can serve two phones:
 * "Redmi Note 13 Pro 5G / POCO X6 5G" is listed under Redmi and under POCO.
 */
export function namesOf(device) {
  const out = [];
  for (const name of device.name.split(/\s+\/\s+/)) {
    const place = placeOf(name);
    if (place) out.push({ ...place, name });
    else if (out.length) out.at(-1).name += ` / ${name}`;   // "POCO F7 / F7 Pro"
    else {
      const brand = name.split(' ')[0];
      out.push({ id: brand.toLowerCase().replace(/[^a-z0-9]+/g, '-'), brand, series: brand, name });
    }
  }
  return out;
}

/** Devices -> [{ id, name, count, series: [{ name, phones: [{ name, device }] }] }], empty brands last. */
export function brandsOf(devices) {
  const brands = new Map(BRANDS.map((b) => [b.id, { id: b.id, name: b.name, count: 0, series: b.series.map(([name]) => ({ name, phones: [] })) }]));
  for (const device of devices) {
    for (const { id, brand, series, name } of namesOf(device)) {
      if (!brands.has(id)) brands.set(id, { id, name: brand, count: 0, series: [{ name: series, phones: [] }] });
      const b = brands.get(id);
      b.series.find((s) => s.name === series).phones.push({ name, device });
      b.count += 1;
    }
  }
  return [...brands.values()]
    .map((b) => ({ ...b, series: b.series.filter((s) => s.phones.length) }))
    .sort((a, b) => !a.count - !b.count);
}
