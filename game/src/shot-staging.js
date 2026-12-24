// Deterministic staged scenes for screenshots (?shot=1..4). These arrange
// the REAL game state — same world, same HUD — into four proof moments:
// 1 cover mid-crossing · 2 full chart · 3 village delivery · 4 skiff+ledger.
import { causewayPoint } from './causeway-network.js';

export function stageShot(state, shot, refreshRoutes) {
  const v = state.world.villages;
  state.staged = true;
  if (shot === 1) {
    // Mid-crossing on the Ternwick -> Oysterham causeway, flood behind.
    const c = state.world.causeways.find(k =>
      (k.a === 5 && k.b === 6) || (k.a === 6 && k.b === 5)) || state.world.causeways[0];
    const p = causewayPoint(c, v, 0.52);
    state.player.x = p.x; state.player.y = p.y;
    state.camera.x = p.x - 230; state.camera.y = p.y - 40;
    state.mode = 'cart';
    state.minute = 56; // flood rising, selected road floods in ~22 min
    state.tideNumber = 3;
    state.windKnots = 14;
    state.activeContract = state.world.contracts.find(k => k.to === 6) || state.world.contracts[0];
    state.activeContract.person = 'Mara';
    state.activeContract.goods = 'fever medicine';
    state.activeContract.cargoKg = 24;
    state.activeContract.deadlineAt = state.minute + 38;
    state.cargoKg = 24;
    state.routeFrom = 5; state.routeTo = 6;
    state.showRoutes = true;
    state.toast = 'Flood edge behind you — 38 min to Mara';
    state.toastUntil = state.minute + 999;
  } else if (shot === 2) {
    state.minute = 64; state.tideNumber = 2; state.mode = 'cart';
    state.player.x = v[5].x + 300; state.player.y = v[5].y + 140;
    state.camera.x = state.player.x; state.camera.y = state.player.y;
    state.activeContract = state.world.contracts.find(k => k.to === 6) || state.world.contracts[0];
    state.activeContract.deadlineAt = state.minute + 74;
    state.cargoKg = state.activeContract.cargoKg;
    state.routeFrom = 5; state.routeTo = 6;
    state.mapOpen = true;
  } else if (shot === 3) {
    // On foot in Oysterham at the delivery moment, villagers gathered.
    state.minute = 38; state.tideNumber = 4; state.mode = 'foot'; state.dusk = false;
    state.player.x = v[6].x - 150; state.player.y = v[6].y + 170;
    state.camera.x = v[6].x - 60; state.camera.y = v[6].y + 90;
    state.activeContract = state.world.contracts.find(k => k.to === 6) || state.world.contracts[0];
    state.activeContract.person = 'Mara';
    state.activeContract.goods = 'fever medicine';
    state.activeContract.cargoKg = 24;
    state.activeContract.deadlineAt = state.minute + 51;
    state.cargoKg = 24;
    v[6].trust = 82; v[6].delivered = 3; v[9].trust = 28; v[9].lampLit = false; v[9].debt = 2;
    state.routeFrom = 6; state.routeTo = 7;
    state.shotPanel = 'village';
    state.toast = 'Delivered to Mara — Oysterham trust 82, lamp lit';
    state.toastUntil = state.minute + 999;
  } else if (shot === 4) {
    // Skiff in the Main Channel at high-water dusk, ledger of 7 tides open.
    state.minute = 118; state.tideNumber = 6; state.mode = 'skiff'; state.dusk = true;
    state.player.x = 1500; state.player.y = 880;
    state.camera.x = 1780; state.camera.y = 900;
    state.activeContract = state.world.contracts.find(k => k.to === 1) || state.world.contracts[1];
    state.activeContract.person = 'Elder Sef';
    state.activeContract.goods = 'bell rope';
    state.activeContract.cargoKg = 18;
    state.activeContract.deadlineAt = state.minute + 44;
    state.cargoKg = 18;
    v[9].trust = 28; v[9].lampLit = false; v[9].debt = 2;
    v[6].trust = 82; v[6].delivered = 3;
    state.coins = 214; state.doneCount = 17;
    state.routeFrom = 5; state.routeTo = 1;
    state.shotPanel = 'ledger';
    state.toast = 'High water: roads gone, the channel is the road';
    state.toastUntil = state.minute + 999;
  }
  refreshRoutes();
}
