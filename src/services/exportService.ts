import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import type { LetterAnalysis, StoredAnalysis } from '@/src/types';
import type { TranslationKey } from '@/src/i18n';
import { ACCENT } from '@/src/themes/rn-tokens';

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function listItems(items: string[]): string {
  if (items.length === 0) return '<p>—</p>';
  return `<ul>${items.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>`;
}

function termsHtml(terms: LetterAnalysis['bureaucratic_terms']): string {
  if (terms.length === 0) return '<p>—</p>';
  return terms
    .map(
      (term) =>
        `<p><strong>${escapeHtml(term.term)}</strong><br/>${escapeHtml(term.simple_explanation)}</p>`,
    )
    .join('');
}

function buildAnalysisHtml(
  analysis: StoredAnalysis,
  labels: Record<string, string>,
): string {
  const { result } = analysis;
  const analysisDate = new Date(analysis.date).toLocaleDateString();

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <style>
    body { font-family: -apple-system, Helvetica, Arial, sans-serif; color: #1a1a1a; margin: 0; padding: 24px; }
    .header { background: ${ACCENT.primary}; color: #fff; padding: 20px 24px; border-radius: 12px; margin-bottom: 24px; }
    .header h1 { margin: 0 0 4px; font-size: 24px; }
    .header p { margin: 0; opacity: 0.85; font-size: 13px; }
    .meta { color: #666; font-size: 13px; margin-bottom: 20px; }
    h2 { color: ${ACCENT.primary}; font-size: 13px; text-transform: uppercase; letter-spacing: 0.5px; margin: 20px 0 8px; }
    p, li { font-size: 14px; line-height: 1.5; }
    ul { padding-left: 20px; }
  </style>
</head>
<body>
  <div class="header">
    <h1>Acheron</h1>
    <p>${escapeHtml(labels.exportSubtitle)}</p>
  </div>
  <p class="meta">${escapeHtml(labels.exportDate)}: ${escapeHtml(analysisDate)} · ${escapeHtml(result.department)}</p>

  <h2>${escapeHtml(labels.summary)}</h2>
  <p>${escapeHtml(result.summary)}</p>

  <h2>${escapeHtml(labels.deadline)}</h2>
  <p>${escapeHtml(result.deadline ?? labels.noDeadline)}</p>

  <h2>${escapeHtml(labels.requiredActions)}</h2>
  ${listItems(result.required_actions)}

  <h2>${escapeHtml(labels.requiredDocuments)}</h2>
  ${listItems(result.required_documents)}

  <h2>${escapeHtml(labels.consequences)}</h2>
  <p>${escapeHtml(result.consequences)}</p>

  <h2>${escapeHtml(labels.bureaucraticTerms)}</h2>
  ${termsHtml(result.bureaucratic_terms)}
</body>
</html>`;
}

export async function exportAnalysisPdf(
  analysis: StoredAnalysis,
  t: (key: TranslationKey) => string,
): Promise<void> {
  const labels = {
    exportSubtitle: t('exportSubtitle'),
    exportDate: t('exportDate'),
    summary: t('summary'),
    deadline: t('deadline'),
    noDeadline: t('noDeadline'),
    requiredActions: t('requiredActions'),
    requiredDocuments: t('requiredDocuments'),
    consequences: t('consequences'),
    bureaucraticTerms: t('bureaucraticTerms'),
  };

  const html = buildAnalysisHtml(analysis, labels);
  const { uri } = await Print.printToFileAsync({ html });

  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(uri, {
      mimeType: 'application/pdf',
      dialogTitle: t('export'),
      UTI: 'com.adobe.pdf',
    });
  }
}
