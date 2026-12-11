export type Level = 1 | 2;
export type Placement = { slot: string; rotation: number };
export type PC = { id: string; expected: string; vlan: number; ip: string; prefix: number; power: boolean; gateway?: string };
export type Probe = { ok: boolean; events: Trace[] };
export type Trace = { text: string; pc?: string; reverse?: boolean };
export type Check = { label: string; ok: boolean; detail: string };
type Mode = 'user' | 'priv' | 'config' | 'vlan' | 'port';
export type Lab = {
  level: Level;
  pcs: PC[];
  placements: Record<string, Placement>;
  cables: Record<string, string>;
  ports: Record<string, { vlan: number; enabled: boolean }>;
  vlans: Record<number, string>;
  switchPower: boolean;
  console: { mode: Mode; vlan: number; port: string };
  note: string;
  probes: string[];
};

export const rooms = {
  1: { title: 'Ruang instalasi', topic: 'LAN dasar', ticket: 'Pasang dua PC dan satu switch. Siapkan jaringan satu subnet agar kedua PC dapat saling ping.' },
  2: { title: 'Lab bersama', topic: 'Access VLAN', ticket: 'Hubungkan dua PC guru dan dua PC siswa ke satu switch. Pastikan broadcast dari tiap kelompok hanya mencapai kelompoknya sendiri.' },
};

export const floorSlots = [
  { id: 'floor-1', label: 'Lantai kiri belakang', x: -1.45, z: -0.85 },
  { id: 'floor-2', label: 'Lantai kanan belakang', x: 1.45, z: -0.85 },
  { id: 'floor-3', label: 'Lantai kiri depan', x: -1.45, z: 1.65 },
  { id: 'floor-4', label: 'Lantai kanan depan', x: 1.45, z: 1.65 },
];
export const wallSlots = [
  { id: 'wall-1', label: 'Dinding kiri', x: -1.5, z: -2.87 },
  { id: 'wall-2', label: 'Dinding kanan', x: 1.5, z: -2.87 },
];
export const portIds = Array.from({ length: 8 }, (_, index) => `p${index + 1}`);

export function createLab(level: Level): Lab {
  const ids = level === 1 ? ['PC-01', 'PC-02'] : ['PC-G1', 'PC-G2', 'PC-S1', 'PC-S2'];
  return {
    level,
    pcs: ids.map((id, i) => ({
      id,
      expected: `192.168.${level === 1 ? 1 : i < 2 ? 10 : 20}.${11 + i % 2}`,
      vlan: level === 1 ? 1 : i < 2 ? 10 : 20,
      ip: '', prefix: 24, power: true,
    })),
    placements: {}, cables: {},
    ports: Object.fromEntries(portIds.map(id => [id, { vlan: 1, enabled: true }])),
    vlans: { 1: 'default' },
    switchPower: true,
    console: { mode: 'user', vlan: 1, port: '' },
    note: '',
    probes: [],
  };
}

export function inventory(lab: Lab) {
  return ['Meja 1', ...(lab.level === 2 ? ['Meja 2'] : []), 'Rak', 'SW1', ...lab.pcs.map(pc => pc.id)];
}

export function slotsFor(lab: Lab, item: string): { id: string; label: string }[] {
  if (item.startsWith('Meja')) return floorSlots;
  if (item === 'Rak') return wallSlots;
  if (item === 'SW1') return lab.placements.Rak
    ? Array.from({ length: 4 }, (_, index) => ({ id: `rack-${index + 1}`, label: `Rak · slot ${index + 1}` })) : [];
  return ['Meja 1', 'Meja 2'].flatMap((desk, index) => lab.placements[desk]
    ? [1, 2].map(slot => ({ id: `desk-${index * 2 + slot}`, label: `${desk} · slot ${slot}` })) : []);
}

export function place(lab: Lab, item: string, slot: string, rotation = 0): string {
  if (!inventory(lab).includes(item) || !slotsFor(lab, item).some(target => target.id === slot)) return 'Lokasi pemasangan tidak sesuai.';
  if (Object.entries(lab.placements).some(([id, p]) => id !== item && p.slot === slot)) return 'Slot ini sudah terisi.';
  lab.placements[item] = { slot, rotation: item.startsWith('Meja') ? rotation : 0 };
  return '';
}

export function connect(lab: Lab, pc: string, port: string): string {
  if (!lab.pcs.some(p => p.id === pc) || !portIds.includes(port) || !lab.placements[pc] || !lab.placements.SW1) return 'Pasang PC dan switch terlebih dahulu.';
  if (lab.cables[pc] || Object.values(lab.cables).includes(port)) return 'Port sudah tersambung. Lepas kabel lama terlebih dahulu.';
  lab.cables[pc] = port;
  return '';
}

export function unplug(lab: Lab, pc: string) {
  delete lab.cables[pc];
}

export function removeItem(lab: Lab, id: string) {
  if (!inventory(lab).includes(id) || !lab.placements[id]) return 'Objek belum terpasang.';
  if (id === 'SW1' || lab.cables[id]) {
    const attached = id === 'SW1' ? Object.values(lab.cables).sort() : ['eth0'];
    if (attached.length) return `Lepaskan kabel di ${attached.join(', ')} dulu.`;
  }
  const slots = id === 'Rak' ? ['rack-1', 'rack-2', 'rack-3', 'rack-4']
    : id === 'Meja 1' ? ['desk-1', 'desk-2'] : id === 'Meja 2' ? ['desk-3', 'desk-4'] : [];
  if (Object.values(lab.placements).some(item => slots.includes(item.slot))) return 'Kosongkan slot perangkat terlebih dahulu.';
  delete lab.placements[id];
  return '';
}

function address(ip: string) {
  if (!/^(0|[1-9]\d{0,2})(\.(0|[1-9]\d{0,2})){3}$/.test(ip)) return null;
  const octets = ip.split('.').map(Number);
  if (octets.some(octet => octet > 255)) return null;
  return octets.reduce((value, octet) => value * 256 + octet, 0);
}

/** Cleans typed IPv4 text: mobile keyboards in comma-decimal locales (id-ID) produce "192,168,1,11". */
export function normalizeAddress(value: string) {
  return value.replace(/[,\u060c\uff0c]/g, '.').replace(/\s+/g, '');
}

/** Accepts "24" or "/24". Empty input stays NaN so validation can name the field. */
export function normalizePrefix(value: string) {
  const text = value.trim().replace(/^\//, '');
  return text === '' ? NaN : Number(text);
}

export function configure(lab: Lab, id: string, ip: string, prefix: number, gateway?: string): string {
  const pc = lab.pcs.find(item => item.id === id);
  if (!pc || !lab.placements[id]) return 'Pasang PC terlebih dahulu.';
  if (address(ip) === null) return 'Alamat IPv4 tidak valid.';
  if (!Number.isInteger(prefix) || prefix < 0 || prefix > 32) return 'Prefix IPv4 harus 0–32.';
  if (gateway && address(gateway) === null) return 'Default gateway harus berupa alamat IPv4 yang valid.';
  pc.ip = ip;
  pc.prefix = prefix;
  if (gateway !== undefined) pc.gateway = gateway;
  return '';
}

export function accessVlan(lab: Lab, port: string, vlan: number) {
  if (!lab.ports[port]) return 'Port tidak tersedia.';
  if (!lab.vlans[vlan]) return 'VLAN belum dibuat.';
  lab.ports[port].vlan = vlan;
  return '';
}

export function link(lab: Lab, id: string) {
  return Boolean(lab.placements.SW1 && lab.placements[id] && lab.switchPower &&
    lab.pcs.find(pc => pc.id === id)?.power && lab.ports[lab.cables[id]]?.enabled);
}

// Each virtual NIC has a unique identity. A probe starts with a fresh forwarding table so it can be replayed.
function forwardFrame(lab: Lab, source: string, destination: string | null, learned: Map<string, string>) {
  const ingress = lab.cables[source];
  const vlan = lab.ports[ingress].vlan;
  learned.set(`${vlan}/${source}`, ingress);
  const egress = destination ? learned.get(`${vlan}/${destination}`) : undefined;
  return lab.pcs.filter(pc => {
    const port = lab.cables[pc.id];
    return pc.id !== source && link(lab, pc.id) && lab.ports[port].vlan === vlan && (!egress || egress === port);
  }).map(pc => pc.id);
}

export function broadcast(lab: Lab, id: string): Probe & { recipients: string[] } {
  return broadcastFrame(lab, id, new Map());
}

function broadcastFrame(lab: Lab, id: string, learned: Map<string, string>): Probe & { recipients: string[] } {
  const ingress = lab.cables[id];
  if (!link(lab, id)) return { ok: false, recipients: [], events: [{ text: `${id}/eth0: link down. Periksa kabel, daya, dan status port.` }] };
  const vlan = lab.ports[ingress].vlan;
  const recipients = forwardFrame(lab, id, null, learned);
  return {
    ok: true, recipients,
    events: [
      { text: `${id} mengirim broadcast ke SW1/${ingress} · VLAN ${vlan}.`, pc: id },
      ...recipients.map(pc => ({ text: `SW1/${lab.cables[pc]} meneruskan broadcast ke ${pc}.`, pc, reverse: true })),
      { text: recipients.length ? `Penerima: ${recipients.join(', ')}.` : 'Tidak ada port aktif lain pada VLAN ini.' },
    ],
  };
}

export function ping(lab: Lab, from: string, to: string): Probe {
  const src = lab.pcs.find(pc => pc.id === from);
  const dst = lab.pcs.find(pc => pc.id === to);
  const a = address(src?.ip ?? '');
  const b = address(dst?.ip ?? '');
  const fail = (text: string): Probe => ({ ok: false, events: [{ text }] });
  if (!src || !dst || src === dst || a === null || b === null) return fail('Pilih dua PC berbeda dengan alamat IPv4.');
  if (a === b || lab.pcs.some(pc => pc !== src && pc !== dst && (pc.ip === src.ip || pc.ip === dst.ip))) return fail('Alamat IPv4 duplikat.');
  if (!link(lab, from) || !link(lab, to)) return fail(`Link down: ${[from, to].filter(id => !link(lab, id)).join(', ')}.`);
  if ([src.prefix, dst.prefix].some(prefix => Math.floor(a / 2 ** (32 - prefix)) !== Math.floor(b / 2 ** (32 - prefix)))) {
    return fail('Tujuan di luar subnet lokal. Ruangan ini tidak memiliki gateway.');
  }
  const learned = new Map<string, string>();
  const arp = broadcastFrame(lab, from, learned);
  if (!arp.recipients.includes(to)) return { ok: false, events: [...arp.events, { text: `ARP untuk ${dst.ip} tidak mendapat balasan. Periksa VLAN port.` }] };
  const events: Trace[] = [{ text: `${from} mencari MAC untuk ${dst.ip} (ARP).` }, ...arp.events.slice(0, -1)];
  for (const [source, target, kind] of [[to, from, 'balasan ARP'], [from, to, 'ICMP echo request'], [to, from, 'ICMP echo reply']]) {
    events.push({ text: `${source} mengirim ${kind}.`, pc: source });
    const recipients = forwardFrame(lab, source, target, learned);
    for (const pc of recipients) {
      events.push({ text: `SW1/${lab.cables[pc]} meneruskan ${kind} ke ${pc}.`, pc, reverse: true });
    }
    if (!recipients.includes(target)) return { ok: false, events: [...events, { text: `${target} tidak menerima ${kind}.` }] };
  }
  return { ok: true, events: [...events, { text: `${from} menerima balasan dari ${dst.ip}.` }] };
}

export function assess(lab: Lab): Check[] {
  const missing = inventory(lab).filter(item => !lab.placements[item]);
  const checks = [{ label: 'Instalasi perangkat', ok: !missing.length, detail: missing.length ? `Belum terpasang: ${missing.join(', ')}.` : 'Furnitur dan perangkat terpasang.' }];
  for (const pc of lab.pcs) {
    const port = lab.cables[pc.id];
    const ok = link(lab, pc.id) && pc.ip === pc.expected && pc.prefix === 24 && lab.ports[port]?.vlan === pc.vlan;
    const status = port ? `SW1/${port} · VLAN ${lab.ports[port].vlan} · ${link(lab, pc.id) ? 'link up' : 'link down'}` : 'belum tersambung';
    checks.push({ label: pc.id, ok, detail: `${status}. Target ${pc.expected}/24 · VLAN ${pc.vlan}.` });
  }
  for (let index = 0; index < lab.pcs.length; index += 2) {
    const a = lab.pcs[index].id;
    const b = lab.pcs[index + 1].id;
    const result = ping(lab, a, b);
    checks.push({ label: `Ping ${a} → ${b}`, ok: result.ok, detail: result.events.at(-1)!.text });
    if (lab.level === 2) {
      const frame = broadcast(lab, a);
      checks.push({ label: `Isolasi broadcast ${a}`, ok: frame.ok && frame.recipients.length === 1 && frame.recipients[0] === b, detail: frame.events.at(-1)!.text });
    }
  }
  return checks;
}

/** Returns a contextual next-step hint for the current lab state. */
export function nextHint(lab: Lab): string {
  const missingFurniture = ['Meja 1', ...(lab.level === 2 ? ['Meja 2'] : []), 'Rak'].filter(id => !lab.placements[id]);
  if (missingFurniture.length) {
    const first = missingFurniture[0];
    return first === 'Rak'
      ? 'Pilih Rak dari hotbar atau Inventaris, lalu pasang di kotak hijau pada dinding.'
      : `Pilih ${first} dari hotbar atau Inventaris, lalu pasang di kotak hijau pada lantai (R untuk putar).`;
  }
  if (!lab.placements.SW1) return 'Pilih SW1, lalu pasang pada salah satu slot hijau di Rak.';
  const missingPcs = lab.pcs.filter(pc => !lab.placements[pc.id]);
  if (missingPcs.length) return `Pilih ${missingPcs.map(pc => pc.id).join(', ')}, lalu pasang pada slot hijau di meja.`;
  if (!lab.switchPower) return 'Nyalakan daya SW1 melalui Inspektur.';
  const offPcs = lab.pcs.filter(pc => !pc.power);
  if (offPcs.length) return `Nyalakan daya ${offPcs.map(pc => pc.id).join(', ')} melalui Inspektur.`;
  const uncabled = lab.pcs.filter(pc => !lab.cables[pc.id]);
  if (uncabled.length) {
    return `Sambungkan ${uncabled[0].id}/eth0 ke port SW1: pilih Kabel di hotbar atau bidik port lalu tekan Tarik kabel.`;
  }
  const disabledPort = lab.pcs.find(pc => !lab.ports[lab.cables[pc.id]]?.enabled);
  if (disabledPort) {
    const port = lab.cables[disabledPort.id];
    return `Port SW1/${port} (${disabledPort.id}) nonaktif. Aktifkan dengan "no shutdown" di konsol SW1.`;
  }
  const wrongIp = lab.pcs.find(pc => pc.ip !== pc.expected || pc.prefix !== 24);
  if (wrongIp) {
    return `Buka ${wrongIp.id} (E / Buka) lalu isi IPv4 ${wrongIp.expected} dengan prefix 24 di Pengaturan Ethernet.`;
  }
  if (lab.level === 2) {
    if (!lab.vlans[10] || !lab.vlans[20]) {
      return 'Buka konsol SW1 dan buat VLAN 10 (GURU) serta VLAN 20 (SISWA) dengan perintah "vlan 10" dan "vlan 20".';
    }
    const wrongVlan = lab.pcs.find(pc => lab.ports[lab.cables[pc.id]]?.vlan !== pc.vlan);
    if (wrongVlan) {
      const port = lab.cables[wrongVlan.id];
      return `${wrongVlan.id} tersambung ke SW1/${port} (VLAN ${lab.ports[port].vlan}). Ubah access VLAN ${port} ke ${wrongVlan.vlan} di panel Port atau konsol SW1.`;
    }
  }
  if (!lab.probes.length) {
    return lab.level === 1
      ? 'Buka Uji jaringan, pilih prediksi, lalu jalankan ping PC-01 → PC-02.'
      : 'Buka Uji jaringan, lalu uji ping (PC-G1 → PC-G2, PC-S1 → PC-S2) serta Uji broadcast.';
  }
  return 'Semua syarat siap! Klik Serahkan lab untuk menilai dan membuka level berikutnya.';
}

const help: Record<Mode, string> = {
  user: 'enable, show vlan brief, show interfaces status',
  priv: 'configure terminal, disable, show vlan brief, show interfaces status',
  config: 'vlan <1–4094>, interface <p1–p8>, exit, end',
  vlan: 'name <nama>, exit, end',
  port: 'switchport mode access, switchport access vlan <ID>, shutdown, no shutdown, exit, end',
};

export function prompt(lab: Lab) {
  return 'SW1' + { user: '>', priv: '#', config: '(config)#', vlan: '(config-vlan)#', port: '(config-if)#' }[lab.console.mode];
}

export function cli(lab: Lab, input: string): { ok: boolean; output: string } {
  if (!lab.placements.SW1 || !lab.switchPower) return { ok: false, output: 'Switch belum terpasang atau mati.' };
  const command = input.trim().replace(/\s+/g, ' ');
  const normalized = command.toLowerCase();
  const state = lab.console;
  const ok = (output = '') => ({ ok: true, output });
  const error = (output: string) => ({ ok: false, output });
  const vlan = /^vlan (\d+)$/.exec(normalized);
  const port = /^interface (p[1-8])$/.exec(normalized);
  const access = /^switchport access vlan (\d+)$/.exec(normalized);
  const name = /^name ([a-z0-9_-]{1,24})$/i.exec(command);

  if (normalized === '?') return ok(help[state.mode]);
  if (normalized === 'show vlan brief') return ok(Object.entries(lab.vlans).map(([id, label]) =>
    `${id.padEnd(4)} ${label.padEnd(12)} ${portIds.filter(p => lab.ports[p].vlan === Number(id)).join(', ')}`).join('\n'));
  if (normalized === 'show interfaces status') return ok(portIds.map(p => {
    const pc = lab.pcs.find(item => lab.cables[item.id] === p);
    return `${p}   ${!lab.ports[p].enabled ? 'disabled' : pc && link(lab, pc.id) ? 'connected' : 'down'}   VLAN ${lab.ports[p].vlan}`;
  }).join('\n'));

  if (state.mode === 'user' && normalized === 'enable') state.mode = 'priv';
  else if (state.mode === 'priv' && normalized === 'disable') state.mode = 'user';
  else if (state.mode === 'priv' && normalized === 'configure terminal') state.mode = 'config';
  else if (['config', 'vlan', 'port'].includes(state.mode) && normalized === 'end') state.mode = 'priv';
  else if (normalized === 'exit' && state.mode !== 'user') state.mode = state.mode === 'priv' ? 'user' : state.mode === 'config' ? 'priv' : 'config';
  else if (state.mode === 'config' && vlan && Number(vlan[1]) >= 1 && Number(vlan[1]) <= 4094) {
    state.vlan = Number(vlan[1]);
    lab.vlans[state.vlan] ??= `VLAN${state.vlan}`;
    state.mode = 'vlan';
  } else if (state.mode === 'vlan' && name) lab.vlans[state.vlan] = name[1];
  else if (state.mode === 'config' && port) {
    state.port = port[1];
    state.mode = 'port';
  } else if (state.mode === 'port' && access) {
    const problem = accessVlan(lab, state.port, Number(access[1]));
    if (problem) return error(problem);
  } else if (state.mode === 'port' && normalized === 'switchport mode access') return ok();
  else if (state.mode === 'port' && ['shutdown', 'no shutdown'].includes(normalized)) lab.ports[state.port].enabled = normalized === 'no shutdown';
  else return error(`Perintah tidak valid dalam mode ini. Pilihan: ${help[state.mode]}.`);
  return ok();
}
