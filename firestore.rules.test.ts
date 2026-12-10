import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const rulesPath = path.resolve(process.cwd(), 'firestore.rules');
const draftPath = path.resolve(process.cwd(), 'DRAFT_firestore.rules');
const blueprintPath = path.resolve(process.cwd(), 'firebase-blueprint.json');

function loadRules(): string {
  if (fs.existsSync(rulesPath)) return fs.readFileSync(rulesPath, 'utf8');
  return fs.readFileSync(draftPath, 'utf8');
}

test('firestore rules enforce default-deny safety net and rules_version 2', () => {
  const rules = loadRules();
  assert.match(rules, /rules_version\s*=\s*'2'/);
  assert.match(rules, /match \/\{document=\*\*\}\s*\{\s*allow read, write: if false;\s*\}/);
});

test('blueprint collections all have explicit match blocks in rules', () => {
  const blueprint = JSON.parse(fs.readFileSync(blueprintPath, 'utf8'));
  const rules = loadRules();
  const collectionNames = Object.keys(blueprint.firestore).map((p) => p.split('/')[1]);
  for (const col of collectionNames) {
    assert.ok(
      rules.includes(`match /${col}/`),
      `Missing match block for blueprint collection: ${col}`,
    );
  }
});

test('Dirty Dozen security invariants are structurally enforced', () => {
  const rules = loadRules();

  // 1 & 3. Admin gate strictly enforces verified email
  assert.match(rules, /request\.auth\.token\.email_verified == true/);
  assert.match(rules, /request\.auth\.token\.email == 'wlstjd471@gmail\.com'/);

  // 4 & 8. Strict key allowlists (hasAll + hasOnly) and size bounds exist on every validator
  assert.ok(rules.includes('isValidSiteContent(incoming())'));
  assert.ok(rules.includes('isValidNewsPost(incoming())'));
  assert.ok(rules.includes('isValidMediaAsset(incoming())'));
  assert.ok(rules.includes('isValidAdminUser(incoming(), adminUid)'));
  assert.ok(rules.includes('data.title.size() <= 140'));
  assert.ok(rules.includes('data.body.size() <= 4000'));
  assert.ok(rules.includes('data.url.size() <= 140000'));

  // 5. ID poisoning guard applied to single-doc targets
  assert.ok(rules.includes("id.matches('^[a-zA-Z0-9_\\\\-]+$')"));
  assert.ok(rules.includes('isValidId(postId)'));
  assert.ok(rules.includes('isValidId(assetId)'));

  // 6 & 7. Server timestamp & immutability
  assert.ok(rules.includes('data.updatedAt == request.time'));
  assert.ok(rules.includes('incoming().createdAt == request.time'));
  assert.ok(rules.includes('incoming().authorUid == existing().authorUid'));
  assert.ok(rules.includes('incoming().createdAt == existing().createdAt'));

  // 9. Bounded tags list
  assert.ok(rules.includes('tags.size() <= 6'));

  // 10. Draft isolation on news_posts get & list
  assert.ok(rules.includes('allow list: if existing().published == true || isAdmin();'));

  // 11. No self-elevation on admins
  assert.match(rules, /match \/admins\/\{adminUid\}[\s\S]*allow create:[\s\S]*isAdmin\(\)/);

  // 12. SiteContent restricted to 'main'
  assert.ok(rules.includes("docId == 'main'"));
});
