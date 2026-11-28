export const ORIGINAL_WORKBOOK_VERSION = 'innerly-workbook-v1';
export const CURRENT_WORKBOOK_VERSION = 'innerly-workbook-v2';

export function isWorkbookVersion(version) {
 return version === CURRENT_WORKBOOK_VERSION || version === ORIGINAL_WORKBOOK_VERSION;
}
