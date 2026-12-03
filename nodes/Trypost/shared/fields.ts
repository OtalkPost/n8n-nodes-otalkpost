import type { INodeProperties, INodePropertyOptions } from 'n8n-workflow';

export const channelLoadOptions: INodeProperties['typeOptions'] = {
	loadOptionsMethod: 'getChannels',
};

export const labelLoadOptions: INodeProperties['typeOptions'] = {
	loadOptionsMethod: 'getLabels',
};

export const mediaUrlValues: INodeProperties[] = [
	{
		displayName: 'URL',
		name: 'url',
		type: 'string',
		default: '',
		placeholder: 'https://example.com/image.jpg',
		description: 'Public http or https URL of the file itself',
	},
	{
		displayName: 'Alt Text',
		name: 'alt',
		type: 'string',
		default: '',
		description: 'Accessibility description of an image',
	},
];

export const mediaItemsExpression =
	'={{ ($value.items || []).map(item => item.alt ? { url: item.url, alt: item.alt } : { url: item.url }) }}';

const contentTypes: Array<[string, string]> = [
	['Bluesky Post', 'bluesky_post'],
	['Discord Message', 'discord_message'],
	['Facebook Post', 'facebook_post'],
	['Facebook Reel', 'facebook_reel'],
	['Facebook Story', 'facebook_story'],
	['Google Business Post', 'google_business_post'],
	['Instagram Feed', 'instagram_feed'],
	['Instagram Reel', 'instagram_reel'],
	['Instagram Story', 'instagram_story'],
	['LinkedIn Page Post', 'linkedin_page_post'],
	['LinkedIn Post', 'linkedin_post'],
	['Mastodon Poll', 'mastodon_poll'],
	['Mastodon Post', 'mastodon_post'],
	['Pinterest Carousel', 'pinterest_carousel'],
	['Pinterest Pin', 'pinterest_pin'],
	['Pinterest Video Pin', 'pinterest_video_pin'],
	['Telegram Post', 'telegram_post'],
	['Threads Ghost Post', 'threads_ghost_post'],
	['Threads Poll', 'threads_poll'],
	['Threads Post', 'threads_post'],
	['TikTok Photo', 'tiktok_photo'],
	['TikTok Video', 'tiktok_video'],
	['X Poll', 'x_poll'],
	['X Post', 'x_post'],
	['YouTube Short', 'youtube_short'],
];

export const contentTypeOptions: INodePropertyOptions[] = contentTypes.map(([name, value]) => ({
	name,
	value,
}));

export const metaJsonExpression =
	'={{ typeof $value === "string" ? JSON.parse($value) : $value }}';
