const PHONE_SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function isPhoneSlug(value: string | null | undefined): value is string {
  return Boolean(value && value.length <= 40 && PHONE_SLUG.test(value));
}

export function normalizePhoneSlug(value: string | null | undefined): string | null {
  const slug = value?.trim().toLowerCase() ?? '';
  return isPhoneSlug(slug) ? slug : null;
}
