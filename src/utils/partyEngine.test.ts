import test from 'node:test';
import assert from 'node:assert/strict';
import { CHARACTERS, DEFAULT_OWNED, MAIN_DUOS, QUICK_MAIN_IDS, getChar, isMainRole } from '../data/characters';
import { KIBOS, getKibo } from '../data/kibos';
import {
  buildBestSlotsForCharacter,
  buildBestSlotsForMain,
  buildSolverParties,
  buildStaticMediaFromPaths,
  evaluateParty,
  evaluateSupportForMainDealer,
  getGoogleDriveFallbackUrl,
  matchIllustFilename,
  normalizeGoogleSheetCsvUrl,
  normalizeImageUrl,
  parseGoogleSheetCsv,
  resolveAssetKey,
  validateAcquiredGeneSlot,
} from './partyEngine';
import type { AcquiredSlot } from '../types/promilia';

test('dataset integrity: 24 playable characters, 216 kibos, objective early-Dec 2026 tiers', () => {
  assert.equal(CHARACTERS.length, 24);
  assert.equal(KIBOS.length, 216);
  assert.equal(getKibo('171')?.name, '팬텀플라이');
  assert.equal(getKibo('200A')?.name, '벨벳 (메이플 파트너)');
  assert.equal(getKibo('62')?.name, '악소로드');
  assert.equal(getKibo('138')?.tier, '1티어');

  // Objective Dec 9, 2026 tier checks (Ruby + Nono 2C balance shift & direct-damage rise)
  assert.equal(getChar('ruby')?.baseTier, '0티어');
  assert.equal(getChar('dosansook')?.baseTier, '0티어');
  assert.equal(getChar('shalle')?.baseTier, '0티어');
  assert.equal(getChar('starborn')?.baseTier, '0티어');
  assert.equal(getChar('luruka')?.baseTier, '0티어');
  assert.equal(getChar('metsa')?.baseTier, '0티어');
  assert.equal(getChar('nono')?.baseTier, '0.5티어');
  assert.equal(getChar('nanhyangja')?.baseTier, '0.5티어');
  assert.equal(getChar('paranta')?.baseTier, '1티어');
  assert.equal(getChar('morwyn')?.baseTier, '1티어');
  assert.equal(getChar('pepe')?.baseTier, '1.5티어');

  // QUICK_MAIN_IDS must contain ONLY Main DPS (맹공/폭발)
  for (const id of QUICK_MAIN_IDS) {
    const c = getChar(id);
    assert.ok(c && isMainRole(c), `Expected ${id} in QUICK_MAIN_IDS to be Main DPS`);
  }

  // Zero Blue Signi (138) leak into non-water curated duos (e.g. Chiyo Dark team)
  for (const duo of MAIN_DUOS.chiyo || []) {
    assert.equal(duo.kibos.includes('138'), false, 'Chiyo Dark team must not use water Kibo 138');
  }
  assert.equal(CHARACTERS.every((c) => Boolean(c.skillSummary && c.metaNote)), true);
});

test('buildBestSlotsForCharacter places Main DPS in Slot 1 and Supports/Amps/Breakers in Slot 2 or 3', () => {
  // Main DPS → Slot 1
  const dosan = buildBestSlotsForCharacter('dosansook');
  assert.ok(dosan);
  assert.equal(dosan.placedSlotIdx, 0);
  assert.equal(dosan.slots[0].charId, 'dosansook');

  const shalle = buildBestSlotsForCharacter('shalle');
  assert.ok(shalle);
  assert.equal(shalle.placedSlotIdx, 0);
  assert.equal(shalle.slots[0].charId, 'shalle');

  // Support (부여) → NEVER Slot 1; placed in Slot 3 alongside optimal Main DPS in Slot 1
  const metsa = buildBestSlotsForCharacter('metsa');
  assert.ok(metsa);
  assert.equal(metsa.placedSlotIdx, 2);
  assert.equal(metsa.slots[2].charId, 'metsa');
  assert.equal(isMainRole(getChar(metsa.slots[0].charId)), true);
  assert.equal(metsa.slots[0].charId, 'dosansook');

  const luruka = buildBestSlotsForCharacter('luruka');
  assert.ok(luruka);
  assert.equal(luruka.placedSlotIdx, 2);
  assert.equal(luruka.slots[2].charId, 'luruka');
  assert.equal(isMainRole(getChar(luruka.slots[0].charId)), true);
  assert.equal(luruka.slots[0].charId, 'shalle');

  // Amp (증폭) → Slot 2 alongside optimal Main DPS in Slot 1
  const maple = buildBestSlotsForCharacter('maple');
  assert.ok(maple);
  assert.equal(maple.placedSlotIdx, 1);
  assert.equal(maple.slots[1].charId, 'maple');
  assert.equal(maple.slots[0].charId, 'dosansook');

  // Breaker (파괴) → Slot 2/3 alongside optimal Main DPS in Slot 1
  const abby = buildBestSlotsForCharacter('abby');
  assert.ok(abby);
  assert.equal(abby.placedSlotIdx, 1);
  assert.equal(abby.slots[1].charId, 'abby');
  assert.equal(abby.slots[0].charId, 'shalle');

  // Nono (2C), Nanhyangja, Paranta → placed in Slot 2/3 with Ruby in Slot 1
  const nono = buildBestSlotsForCharacter('nono');
  assert.ok(nono);
  assert.equal(nono.slots[0].charId, 'ruby');
  assert.ok(nono.placedSlotIdx === 1 || nono.placedSlotIdx === 2);
  assert.equal(nono.slots[nono.placedSlotIdx].charId, 'nono');

  const nanhyangja = buildBestSlotsForCharacter('nanhyangja');
  assert.ok(nanhyangja);
  assert.equal(nanhyangja.slots[0].charId, 'ruby');
  assert.equal(nanhyangja.placedSlotIdx, 1);

  const paranta = buildBestSlotsForCharacter('paranta');
  assert.ok(paranta);
  assert.equal(paranta.slots[0].charId, 'ruby');
  assert.equal(paranta.slots[1].charId, 'nanhyangja');
  assert.equal(paranta.slots[2].charId, 'paranta');
  assert.equal(paranta.placedSlotIdx, 2);
  assert.equal(
    paranta.slots.some((s) => s.charId === 'nono'),
    false,
    'Paranta is an alternative Breaker, not stacked with Nono'
  );

  // Every non-DPS character across all 24 characters must land in Slot 2 or 3 with a true Main DPS in Slot 1
  for (const c of CHARACTERS) {
    const res = buildBestSlotsForCharacter(c.id);
    assert.ok(res, `Expected valid build for ${c.id}`);
    const slot0Char = getChar(res.slots[0].charId);
    assert.ok(slot0Char && isMainRole(slot0Char), `Slot 1 must be Main DPS when picking ${c.id}`);
    if (isMainRole(c)) {
      assert.equal(res.placedSlotIdx, 0);
      assert.equal(res.slots[0].charId, c.id);
    } else {
      assert.ok(
        res.placedSlotIdx === 1 || res.placedSlotIdx === 2,
        `Non-DPS ${c.id} (${c.role}) must be placed in Slot 2 or 3, got index ${res.placedSlotIdx}`
      );
      assert.equal(res.slots[res.placedSlotIdx].charId, c.id);
    }
    const ids = res.slots.map((s) => s.charId);
    assert.equal(new Set(ids).size, 3, `Duplicate character in party for ${c.id}`);
    const cleverCount = res.slots.filter((s) => s.shiny === '영리한 두뇌').length;
    assert.ok(cleverCount <= 1, `Duplicate 영리한 두뇌 for ${c.id}`);
    assert.notEqual(res.slots[0].shiny, '영리한 두뇌', `Slot 1 must not hold 영리한 두뇌 for ${c.id}`);
  }
});

test('evaluateParty scores 0-tier Dosansook party cleanly and detects warnings', () => {
  const best = buildBestSlotsForMain('dosansook');
  assert.ok(best);
  const ev = evaluateParty(best);
  assert.equal(ev.empty, false);
  assert.equal(ev.tier.label, '0티어');
  assert.ok(ev.score >= 92, `Expected >= 92, got ${ev.score}`);
  assert.equal(ev.cleverDup, false);
  assert.equal(ev.mechWarnings.length, 0);

  // Duplicate 영리한 두뇌 penalty & warning
  const dupEv = evaluateParty([
    { charId: 'dosansook', kiboNo: '171', shiny: '비범' },
    { charId: 'maple', kiboNo: '062', shiny: '영리한 두뇌' },
    { charId: 'metsa', kiboNo: '073', shiny: '영리한 두뇌' },
  ]);
  assert.equal(dupEv.cleverDup, true);
  assert.ok(dupEv.score < ev.score);

  // Transcendence crit-rate warning with kibo 186
  const warnEv = evaluateParty([
    { charId: 'dosansook', kiboNo: '186', shiny: '비범' },
    { charId: 'maple', kiboNo: '062', shiny: '영리한 두뇌' },
    { charId: 'metsa', kiboNo: '073', shiny: '조바심' },
  ]);
  assert.equal(warnEv.mechWarnings.length, 1);

  // Ruby + Nanhyangja + Nono (2C) & Ruby + Luruka + Nono (2C) Break decks evaluate as 0-tier
  const rubyNanNono = buildBestSlotsForMain('ruby');
  assert.ok(rubyNanNono);
  assert.equal(rubyNanNono[1].charId, 'nanhyangja');
  assert.equal(rubyNanNono[2].charId, 'nono');
  const rubyNanEv = evaluateParty(rubyNanNono);
  assert.equal(rubyNanEv.tier.label, '0티어');
  assert.ok(rubyNanEv.score >= 95, `Expected Ruby+Nanhyangja+Nono >= 95, got ${rubyNanEv.score}`);

  const rubyLurukaNonoEv = evaluateParty([
    { charId: 'ruby', kiboNo: '195', shiny: '비범' },
    { charId: 'luruka', kiboNo: '197', shiny: '영리한 두뇌' },
    { charId: 'nono', kiboNo: '099', shiny: '조바심' },
  ]);
  assert.equal(rubyLurukaNonoEv.tier.label, '0티어');
  assert.ok(rubyLurukaNonoEv.score >= 95, `Expected Ruby+Luruka+Nono >= 95, got ${rubyLurukaNonoEv.score}`);

  // Alternative 5★ Breaker variant: Ruby + Nanhyangja + Paranta
  const rubyNanParantaEv = evaluateParty([
    { charId: 'ruby', kiboNo: '195', shiny: '비범' },
    { charId: 'nanhyangja', kiboNo: '199', shiny: '영리한 두뇌' },
    { charId: 'paranta', kiboNo: '054', shiny: '조바심' },
  ]);
  assert.ok(rubyNanParantaEv.score >= 88, `Expected Ruby+Nanhyangja+Paranta >= 88, got ${rubyNanParantaEv.score}`);
});

test('evaluateSupportForMainDealer ranks 0-tier synergy and penalizes duplicate main DPS', () => {
  const mapleRank = evaluateSupportForMainDealer('dosansook', 'maple', 'metsa');
  assert.equal(mapleRank.tier, '0티어');
  assert.equal(mapleRank.score, 100);

  const dupMain = evaluateSupportForMainDealer('dosansook', 'shalle', null);
  assert.equal(dupMain.tier, '3티어');
});

test('buildSolverParties creates zero-duplicate parties and respects Slot 1 pins objectively', () => {
  const { parties } = buildSolverParties(DEFAULT_OWNED, 3, ['shalle', null, null, null, null]);
  assert.equal(parties.length, 3);
  assert.equal(parties[0].mainName, '샬레');
  assert.equal(parties[0].pinned, true);

  const seen = new Set<string>();
  for (const p of parties) {
    let cleverCount = 0;
    for (const s of p.slots) {
      if (s.charId) {
        assert.equal(seen.has(s.charId), false, `Duplicate character ${s.charId} across parties`);
        seen.add(s.charId);
      }
      if (s.shiny === '영리한 두뇌') cleverCount++;
    }
    assert.ok(cleverCount <= 1, `Expected <= 1 영리한 두뇌 per party, got ${cleverCount}`);
  }
});

test('validateAcquiredGeneSlot permits same-name different-grade stacking and blocks exact duplicates', () => {
  const base: AcquiredSlot[] = [
    { trait: '용맹', grade: '희귀' },
    { trait: '', grade: '희귀' },
    { trait: '', grade: '희귀' },
    { trait: '', grade: '희귀' },
    { trait: '', grade: '희귀' },
    { trait: '', grade: '희귀' },
  ];

  const stacked = validateAcquiredGeneSlot(base, 1, '용맹', '우수');
  assert.equal(stacked.ok, true);

  const blocked = validateAcquiredGeneSlot(base, 1, '용맹', '희귀');
  assert.equal(blocked.ok, false);
});

test('normalizeImageUrl & getGoogleDriveFallbackUrl handle Drive variants cleanly', () => {
  assert.equal(
    normalizeImageUrl('https://drive.google.com/file/d/AbC_123-xyZ/view?usp=sharing'),
    'https://lh3.googleusercontent.com/d/AbC_123-xyZ'
  );
  assert.equal(
    normalizeImageUrl('https://drive.usercontent.google.com/download?id=DriveFile9988&export=view'),
    'https://lh3.googleusercontent.com/d/DriveFile9988'
  );
  assert.equal(
    getGoogleDriveFallbackUrl('https://drive.google.com/file/d/AbC_123-xyZ/view'),
    'https://drive.google.com/thumbnail?id=AbC_123-xyZ&sz=w1000'
  );
});

test('normalizeGoogleSheetCsvUrl auto-converts standard edit & pubhtml links to CSV', () => {
  const editRes = normalizeGoogleSheetCsvUrl(
    'https://docs.google.com/spreadsheets/d/1AbCdEfGhIjKlMnOpQr/edit?gid=456#gid=456'
  );
  assert.equal(editRes.wasConverted, true);
  assert.equal(
    editRes.primaryUrl,
    'https://docs.google.com/spreadsheets/d/1AbCdEfGhIjKlMnOpQr/export?format=csv&gid=456'
  );
  assert.equal(
    editRes.fallbackUrl,
    'https://docs.google.com/spreadsheets/d/1AbCdEfGhIjKlMnOpQr/gviz/tq?tqx=out:csv&gid=456'
  );

  const pubHtmlRes = normalizeGoogleSheetCsvUrl(
    'https://docs.google.com/spreadsheets/d/e/2PACX-1vTestPubId/pubhtml'
  );
  assert.equal(pubHtmlRes.wasConverted, true);
  assert.equal(
    pubHtmlRes.primaryUrl,
    'https://docs.google.com/spreadsheets/d/e/2PACX-1vTestPubId/pub?output=csv'
  );

  const csvRes = normalizeGoogleSheetCsvUrl(
    'https://docs.google.com/spreadsheets/d/e/2PACX-1vTestPubId/pub?output=csv'
  );
  assert.equal(csvRes.wasConverted, false);
});

test('parseGoogleSheetCsv resolves Korean names, bare IDs, 3-column sheets, and detects HTML/folder links', () => {
  const csv = [
    '\uFEFF이름,key,링크,비고',
    '배경01,banner:1,https://drive.google.com/file/d/FILE1/view,메인',
    '도산소옥,,https://example.com/dosan.webp,"바람,빛 딜러"',
    '치요,https://example.com/chiyo.png',
    'ruby,https://example.com/ruby.png,메모',
    '171,https://example.com/kibo171.webp',
    '62,https://example.com/kibo062.webp',
    '배너2,https://example.com/b2.jpg',
    '루비폴더,https://drive.google.com/drive/folders/1234567890',
  ].join('\n');

  const parsed = parseGoogleSheetCsv(csv);
  assert.equal(parsed.isHtml, false);
  assert.equal(parsed.count, 7);
  assert.equal(parsed.folderLinkCount, 1);
  assert.equal(parsed.banners[0], 'https://lh3.googleusercontent.com/d/FILE1');
  assert.equal(parsed.banners[1], 'https://example.com/b2.jpg');
  assert.equal(parsed.images['char:dosansook'], 'https://example.com/dosan.webp');
  assert.equal(parsed.images['char:chiyo'], 'https://example.com/chiyo.png');
  assert.equal(parsed.images['char:ruby'], 'https://example.com/ruby.png');
  assert.equal(parsed.images['kibo:171'], 'https://example.com/kibo171.webp');
  assert.equal(parsed.images['kibo:062'], 'https://example.com/kibo062.webp');

  const htmlParsed = parseGoogleSheetCsv('<!DOCTYPE html><html><head><title>Sign in</title></head></html>');
  assert.equal(htmlParsed.isHtml, true);
  assert.equal(htmlParsed.count, 0);
});

test('resolveAssetKey and matchIllustFilename handle macOS NFD Korean filenames and Kibo codes', () => {
  assert.equal(resolveAssetKey('도산소옥'.normalize('NFD'))?.assetKey, 'char:dosansook');
  assert.equal(resolveAssetKey('미나모토 치요'.normalize('NFD'))?.assetKey, 'char:chiyo');
  assert.equal(resolveAssetKey('배경03'.normalize('NFD'))?.assetKey, 'banner:3');

  const nfdChar = matchIllustFilename('도산소옥_초상화.png'.normalize('NFD'));
  assert.equal(nfdChar?.assetKey, 'char:dosansook');
  assert.equal(nfdChar?.kind, 'char');

  const nfdAlias = matchIllustFilename('치요.webp'.normalize('NFD'));
  assert.equal(nfdAlias?.assetKey, 'char:chiyo');

  const kiboNum = matchIllustFilename('171.webp');
  assert.equal(kiboNum?.assetKey, 'kibo:171');
  assert.equal(kiboNum?.kind, 'kibo');

  const kiboZero = matchIllustFilename('62_악소로드.png'.normalize('NFD'));
  assert.equal(kiboZero?.assetKey, 'kibo:062');

  assert.equal(matchIllustFilename('unrelated_photo.jpg'), null);
});

test('buildStaticMediaFromPaths maps public/images files into encoded character, kibo, and banner URLs', () => {
  const nfdDosan = '도산소옥.png'.normalize('NFD');
  const res = buildStaticMediaFromPaths([
    nfdDosan,
    'chars/루비.webp',
    'chars/치요.png',
    'kibos/171.webp',
    'kibos/62_악소로드.png',
    '배경01.jpg',
    'banners/2.png',
  ]);

  assert.equal(res.images['char:dosansook'], `/images/${encodeURIComponent(nfdDosan)}`);
  assert.equal(res.images['char:ruby'], `/images/chars/${encodeURIComponent('루비.webp')}`);
  assert.equal(res.images['char:chiyo'], `/images/chars/${encodeURIComponent('치요.png')}`);
  assert.equal(res.images['kibo:171'], '/images/kibos/171.webp');
  assert.equal(res.images['kibo:062'], `/images/kibos/${encodeURIComponent('62_악소로드.png')}`);
  assert.equal(res.banners[0], `/images/${encodeURIComponent('배경01.jpg')}`);
  assert.equal(res.banners[1], '/images/banners/2.png');
});
