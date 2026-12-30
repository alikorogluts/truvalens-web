export interface AnalysisDisplayInput {
  isDeepfake: boolean;
  deepfakeProbability?: number | null;
  cnnConfidence?: number | null;
}

const ANALYSIS_NOTE =
  'Modelin sınıf sırası henüz doğrulanmadı. Bu skor, görselin gerçek veya yapay olduğunu kanıtlamaz.';

function clampPercent(value: number) {
  return Math.min(100, Math.max(0, value));
}

function toPercent(value?: number | null) {
  if (value == null || Number.isNaN(value)) return 0;
  return clampPercent(value <= 1 ? value * 100 : value);
}

function getDeepfakeProbability(input: AnalysisDisplayInput) {
  if (input.deepfakeProbability != null) {
    return clampPercent(input.deepfakeProbability);
  }

  return toPercent(input.cnnConfidence);
}

export function getDisplayResultLabel(input: AnalysisDisplayInput) {
  return input.isDeepfake ? 'SINIF 0' : 'SINIF 1';
}

export function getDisplayConfidenceLabel(input: AnalysisDisplayInput) {
  return input.isDeepfake ? 'SINIF 0 SKORU' : 'SINIF 1 SKORU';
}

export function getDisplayConfidenceValue(input: AnalysisDisplayInput) {
  const deepfakeProbability = getDeepfakeProbability(input);
  const value = input.isDeepfake ? deepfakeProbability : 100 - deepfakeProbability;
  return Math.round(clampPercent(value));
}

export function getAnalysisExplanation(input: AnalysisDisplayInput) {
  return `${getDisplayResultLabel(input)}: Kaydedilen model çıktısı. ${ANALYSIS_NOTE}`;
}
