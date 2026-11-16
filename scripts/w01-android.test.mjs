import { test } from 'node:test';
import assert from 'node:assert/strict';
import { selectNode } from './w01-android.mjs';
test('Android accessibility label and bounds', () => {
  const xml = '<node text="" content-desc="Chấp nhận lời mời" clickable="true" enabled="true" bounds="[10,20][110,80]" />';
  assert.deepEqual(selectNode(xml, 'Chấp nhận lời mời'), {x:60,y:50});
  assert.equal(selectNode(xml, 'Chấp nhận'), null);
});
test('Only editable input matches field; disabled and empty bounds refused', () => {
  assert.equal(selectNode('<node text="Email" bounds="[0,0][20,20]" />', 'Email', true), null);
  assert.equal(selectNode('<node text="X" enabled="false" bounds="[0,0][20,20]" />', 'X'), null);
  assert.equal(selectNode('<node text="X" bounds="[0,0][0,0]" />', 'X'), null);
  assert.deepEqual(selectNode('<node class="android.widget.EditText" content-desc="Email" bounds="[0,0][20,20]" />', 'Email', true), {x:10,y:10});
});
