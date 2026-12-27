interface ImportMetaEnv {
	readonly PUBLIC_PR_NUMBER?: string;
	readonly PUBLIC_REPO_URL?: string;
}

interface ImportMeta {
	readonly env: ImportMetaEnv;
}

interface Window {
	MathJax?: {
		startup?: { promise: Promise<void> };
		typesetPromise(elements: HTMLElement[]): Promise<void>;
	};
}
