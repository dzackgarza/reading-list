import { defineCollection, z } from 'astro:content';
import { formats, topics } from './data/catalogue';
import { glob } from 'astro/loaders';

const cta = z.object({
	title: z.string(),
	text: z.string().optional(),
	button: z.string().default('Learn More'),
	href: z.string(),
});

const row = z.object({
	heading: z.string(),
	paragraphs: z.array(z.string()),
	image: z.string().optional(),
	imageAlt: z.string().default(''),
	cta: z.object({ label: z.string(), href: z.string() }).optional(),
	reverse: z.boolean().optional(),
	variant: z.enum(['default', 'alt']).optional(),
});

const pages = defineCollection({
	loader: glob({ pattern: '**/*.md', base: './src/content/pages' }),
	schema: z.object({
		title: z.string(),
		description: z.string().optional(),
		shareImage: z.string().optional(),
		cta: cta.optional(),
		rows: z.array(row).optional(),
	}),
});

const reading = defineCollection({
	loader: glob({ pattern: '**/*.md', base: './src/content/reading' }),
	schema: z.object({
		title: z.string(),
		authors: z.array(z.string()).default([]),
		year: z.number().int().optional(),
		venue: z.string().optional(),
		url: z.string().url(),
		doi: z.string().optional(),
		addedDate: z.coerce.date(),
		format: z.enum(Object.keys(formats) as [keyof typeof formats, ...(keyof typeof formats)[]]),
		tags: z.array(z.enum(topics)).min(1),
		arxiv: z.string().regex(/^(?:[a-z.-]+\/\d{7}|\d{4}\.\d{4,5})(?:v\d+)?$/i).optional(),
		abstract: z.string().optional(),
		abstractUrl: z.string().url().optional(),
		preface: z.string().optional(),
		prefaceUrl: z.string().url().optional(),
		sourcePdf: z.enum(['abstract', 'preface']).optional(),
		openAlex: z.string().regex(/^W[0-9]+$/).optional(),
		contributor: z.string().optional(),
		reason: z.string().trim().min(1),
		slug: z.string().optional(),
		draft: z.boolean().default(false),
	}),
});

export const collections = { pages, reading };
