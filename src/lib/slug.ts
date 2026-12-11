// "Why a Caspian Port Matters to Japan" -> "why-a-caspian-port-matters-to-japan"
export function slugify(input: string) {
  const s = (input || "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/&/g, " and ")
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") 
    .slice(0, 80)
    .replace(/-+$/g, "");
  return s || "article";
}



// Link of one article: <basePath>/<slug>
// The slug is created by the backend from the title.
export function articlePath(basePath: string, post: { _id: string; slug?: string }) {
  return `${basePath}/${post.slug || post._id}`;
}
