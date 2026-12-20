import dns from "node:dns/promises";
import ipaddr from "ipaddr.js";

export const validateUrl = async (value: string) => {
  const url = new URL(value);

  if (!["http:", "https:"].includes(url.protocol)) {
    throw new Error("Invalid protocol");
  }

  if (url.username || url.password) {
    throw new Error("URL credentials are not allowed");
  }

  if (url.port && !["80", "443"].includes(url.port)) {
    throw new Error("Port not allowed");
  }

  const hostname = url.hostname.replace(/^\[|\]$/g, "");

  const addresses = await dns.lookup(hostname, {
    all: true
  });

  if (!addresses.length) {
    throw new Error("Hostname resolution failed");
  }

  for (const record of addresses) {
    const address = ipaddr.process(record.address);

    if (address.range() !== "unicast") {
      throw new Error("Restricted IP address");
    }
  }

  return {
    url,
    address: addresses[0].address,
    family: addresses[0].family
  };
};