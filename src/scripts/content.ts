/* يشغّل طبقة التعديلات على كل صفحات الموقع. */
import { applyContent } from './content-lib';

if (typeof document !== 'undefined') {
  const run = () => void applyContent();
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run, { once: true });
  } else {
    run();
  }
}
