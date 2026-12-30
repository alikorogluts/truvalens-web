import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getDisplayConfidenceValue, getDisplayResultLabel, getAnalysisExplanation } from '../lib/analysis-display.ts';

test('show the stored output without claiming verified authenticity', () => {
  for (const [isDeepfake, cnnConfidence, index, percent] of [[true, 0.62, 0, 62], [false, 0.2, 1, 80], [true, 0.5, 0, 50]]) {
    const item = { isDeepfake, cnnConfidence };
    assert.equal(getDisplayConfidenceValue(item), percent);
    assert.equal(getDisplayResultLabel(item), 'SINIF ' + index);
    assert.match(getAnalysisExplanation(item), /doğrulanmadı/);
  }
});
