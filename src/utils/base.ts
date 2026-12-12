export function withBase(href: string): string {
	if (/^([a-z][a-z0-9+.-]*:)?\/\//i.test(href) || /^(mailto|tel):/i.test(href) || href.startsWith('#')) {
		return href;
	}
	const base = import.meta.env.BASE_URL.replace(/\/$/, '');
	return base + (href.startsWith('/') ? href : `/${href}`);
}

export const isPreviewBuild = Boolean(import.meta.env.PUBLIC_PR_NUMBER);
