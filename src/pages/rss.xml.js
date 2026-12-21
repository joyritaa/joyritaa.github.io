import rss from '@astrojs/rss';
import settings from '../data/settings.json';
import { getWriteups } from '../lib/utils';

export async function GET(context) {
  const posts = await getWriteups();
  return rss({
    title: settings.title,
    description: settings.description,
    site: context.site,
    items: posts.map((post) => ({
      title: post.data.title,
      pubDate: post.data.date,
      description: post.data.summary,
      categories: [post.data.category, ...post.data.tags],
      link: `/writeups/${post.id}/`,
    })),
  });
}
