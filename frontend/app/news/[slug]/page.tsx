import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SiteShell from "../../home/include/site-shell";
import { allPosts, findPost } from "../../home/include/catalog";
import { container, cx, section } from "../../home/include/ui";
import NewsSidebar from "../include/news-sidebar";
import Article from "./include/article";
import PostNav from "./include/post-nav";
import { getPost, getPosts } from "../../lib/backend";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return allPosts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const slug = (await params).slug;
  const post = (await getPost(slug)) ?? findPost(slug);
  return {
    title: `${post ? post.title : "Article not found"} | Madras Modern Tourism`,
    description: post?.excerpt,
  };
}

export default async function NewsPostPage({ params }: Props) {
  const { slug } = await params;
  const [fromBackend, list] = await Promise.all([getPost(slug), getPosts()]);
  const posts = list ?? allPosts;
  const post = fromBackend ?? findPost(slug);
  if (!post) notFound();

  const i = posts.findIndex((p) => p.slug === post.slug);
  return (
    <SiteShell current="/news" title={post.title}>
      <section className={section}>
        <div className={cx(container, "grid grid-cols-[minmax(0,1fr)_360px] gap-[40px] max1024:grid-cols-[1fr]")}>
          <div>
            <Article post={post} />
            <PostNav prev={i > 0 ? posts[i - 1] : undefined} next={i >= 0 ? posts[i + 1] : undefined} />
          </div>
          <NewsSidebar exclude={post.slug} posts={posts} />
        </div>
      </section>
    </SiteShell>
  );
}
