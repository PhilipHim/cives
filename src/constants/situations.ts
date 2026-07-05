import type { SituationId } from '@/src/types';
import type { TranslationKey } from '@/src/i18n';

export interface CommonSituation {
  id: SituationId;
  labelKey: TranslationKey;
  questionKey: TranslationKey;
}

export const COMMON_SITUATIONS: CommonSituation[] = [
  { id: 'kuendigung', labelKey: 'situationKuendigung', questionKey: 'situationKuendigungQ' },
  { id: 'ummeldung', labelKey: 'situationUmmeldung', questionKey: 'situationUmmeldungQ' },
  { id: 'bafoeg', labelKey: 'situationBafoeg', questionKey: 'situationBafoegQ' },
  { id: 'krankenversicherung', labelKey: 'situationKrankenversicherung', questionKey: 'situationKrankenversicherungQ' },
  { id: 'fuehrerschein', labelKey: 'situationFuehrerschein', questionKey: 'situationFuehrerscheinQ' },
  { id: 'steuererklaerung', labelKey: 'situationSteuererklaerung', questionKey: 'situationSteuererklaerungQ' },
];
