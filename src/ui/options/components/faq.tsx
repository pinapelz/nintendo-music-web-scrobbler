import { t } from '@/util/i18n';

/**
 * Component that shows some frequently asked questions
 */
export default function FAQ() {
	return (
		<>
			<h1>{t('faqTitle')}</h1>

			<h2>{t('faqQuestion1')}</h2>
			<p>{t('faqAnswer1a')}</p>
			<p>{t('faqAnswer1b')}</p>

			<h2>{t('faqQuestion2')}</h2>
			<p>{t('faqAnswer2a')}</p>
			<p>{t('faqAnswer2b')}</p>

			<h2>{t('faqQuestion3')}</h2>
			<p>{t('faqAnswer3a')}</p>
			<p>{t('faqAnswer3b')}</p>
		</>
	);
}
