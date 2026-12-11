import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { accessVlan, createLab, place, connect, unplug, configure, ping, broadcast, assess, cli, nextHint, normalizeAddress, normalizePrefix, removeItem } from '../src/lab.ts';

test('mobile keyboard input is normalized before IPv4 validation', () => {
  assert.equal(normalizeAddress(' 192,168,1,11 '), '192.168.1.11');
  assert.equal(normalizeAddress('192.168. 1.12'), '192.168.1.12');
  assert.equal(normalizePrefix('/24'), 24);
  assert.ok(Number.isNaN(normalizePrefix(' ')));
  const lab = createLab(1);
  place(lab, 'Meja 1', 'floor-1');
  place(lab, 'PC-01', 'desk-1');
  assert.equal(configure(lab, 'PC-01', normalizeAddress('192,168,1,11'), normalizePrefix('24')), '');
  assert.equal(lab.pcs[0].ip, '192.168.1.11');
});

function fixture(level: 1 | 2) {
  const lab = createLab(level);
  place(lab, 'Meja 1', 'floor-1');
  place(lab, 'Rak', 'wall-1');
  place(lab, 'SW1', 'rack-1');
  if (level === 2) place(lab, 'Meja 2', 'floor-2');
  lab.pcs.forEach((pc, index) => {
    place(lab, pc.id, `desk-${index + 1}`);
    connect(lab, pc.id, `p${8 - index}`);
    configure(lab, pc.id, pc.expected, 24);
  });
  return lab;
}

test('device panel VLAN updates the same port used by CLI and ping', () => {
  const lab = fixture(2);
  for (const command of ['enable', 'configure terminal', 'vlan 20', 'exit', 'interface p6', 'switchport access vlan 20']) cli(lab, command);
  assert.equal(ping(lab, 'PC-S2', 'PC-S1').ok, false);
  assert.ok(accessVlan(lab, 'p5', 29));
  assert.equal(accessVlan(lab, 'p5', 20), '');
  assert.match(cli(lab, 'show vlan brief').output, /20\s+VLAN20\s+p5, p6/);
  assert.equal(ping(lab, 'PC-S2', 'PC-S1').ok, true);
});

test('Ethernet form validates gateway and prefix without discarding the active configuration', () => {
  const lab = fixture(1);
  assert.equal(configure(lab, 'PC-01', '192.168.1.11', 0, '192.168.1.1'), '');
  assert.match(configure(lab, 'PC-01', '192.168.1.12', 24, 'invalid'), /gateway/);
  assert.match(configure(lab, 'PC-01', '192.168.1.12', 33, ''), /Prefix/);
  assert.equal(lab.pcs[0].gateway, '192.168.1.1');
  assert.equal(lab.pcs[0].ip, '192.168.1.11');
  assert.equal(lab.pcs[0].prefix, 0);
});

test('Level 1 requires placement, links, and IPv4 and recovers after reconnecting', () => {
  const lab = fixture(1);
  assert.equal(assess(lab).every(row => row.ok), true);
  assert.ok(connect(lab, lab.pcs[1].id, 'p8'));
  unplug(lab, lab.pcs[0].id);
  assert.equal(ping(lab, lab.pcs[0].id, lab.pcs[1].id).ok, false);
  connect(lab, lab.pcs[0].id, 'p6');
  assert.equal(assess(lab).every(row => row.ok), true);
});

test('removal blocks attached hardware and retains configuration after reinstallation', () => {
  const lab = fixture(1);
  assert.match(removeItem(lab, 'SW1'), /p8/);
  assert.ok(removeItem(lab, 'Meja 1'));
  const pc = lab.pcs[0];
  unplug(lab, pc.id);
  assert.equal(removeItem(lab, pc.id), '');
  assert.equal(pc.ip, pc.expected);
  assert.equal(place(lab, pc.id, 'desk-1'), '');
  assert.equal(pc.ip, pc.expected);
});

test('Level 2 grades the connected ports and broadcasts in both directions', () => {
  const lab = fixture(2);
  const run = (source: string) => source.split(';').forEach(command => assert.equal(cli(lab, command).ok, true));
  run('enable;configure terminal;vlan 10;name GURU;exit;vlan 20;name SISWA;exit');
  for (const [port, vlan] of [['p8',10], ['p7',10], ['p6',20], ['p4',20]]) {
    run(`interface ${port};switchport mode access;switchport access vlan ${vlan};exit`);
  }
  assert.equal(assess(lab).every(row => row.ok), false);
  run('interface p5;switchport access vlan 20;exit;end');
  assert.deepEqual(broadcast(lab, 'PC-G1').recipients, ['PC-G2']);
  assert.deepEqual(broadcast(lab, 'PC-S1').recipients, ['PC-S2']);
  assert.equal(assess(lab).every(row => row.ok), true);
  assert.equal(cli(lab, 'unsupported').ok, false);
});

test('occupancy, rotations, and IPv4 validation preserve existing valid state', () => {
  const lab = fixture(2);
  assert.ok(place(lab, 'Meja 2', 'floor-1'));
  assert.ok(place(lab, 'PC-S2', 'desk-1'));
  assert.ok(configure(lab, 'PC-G1', '300.1.1.1', 24));
  assert.equal(lab.pcs[0].ip, lab.pcs[0].expected);
  assert.equal(place(lab, 'Meja 1', 'floor-3', 90), '');
  assert.equal(lab.placements['PC-G1'].slot, 'desk-1');
});

test('gameplay hints progress through placement, cabling, IP, VLAN, and testing', () => {
  const fresh = createLab(1);
  assert.match(nextHint(fresh), /Meja 1/);
  place(fresh, 'Meja 1', 'floor-1');
  assert.match(nextHint(fresh), /Rak/);
  place(fresh, 'Rak', 'wall-1');
  assert.match(nextHint(fresh), /SW1/);
  place(fresh, 'SW1', 'rack-1');
  assert.match(nextHint(fresh), /PC-01/);

  const ready = fixture(2);
  assert.match(nextHint(ready), /VLAN 10/);
  cli(ready, 'enable');
  cli(ready, 'configure terminal');
  cli(ready, 'vlan 10');
  cli(ready, 'exit');
  cli(ready, 'vlan 20');
  cli(ready, 'exit');
  assert.match(nextHint(ready), /SW1\/p8/);
});
