import type { NextConfig } from "next";

/**
 * Projects that are deployed separately but served under this site
 * (Next.js multi-zones). Each project builds with `basePath` set to its
 * `path` and has its own public production domain. A rewrite keeps the
 * visitor on www.bhimbkc.com while the project serves the page.
 *
 * To add a project: deploy it with that base path, give it a public domain,
 * add one line here, and set its origin variable in Vercel (Preview first,
 * Production after verification). Link to it with a plain <a>, not <Link>.
 * A zone whose variable is unset adds no rewrites, so the site is unchanged.
 */
const zones = [
  { path: "/projects/cubilect", originEnv: "CUBILECT_ORIGIN" },
];

/** The origin from an environment variable, without a trailing slash, or undefined. */
function zoneOrigin(name: string): string | undefined {
  const value = process.env[name]?.trim().replace(/\/+$/, "");
  if (!value) return undefined;
  if (!/^https?:\/\/[^/]+$/.test(value)) {
    throw new Error(`${name} must be an origin such as https://example.com, without a path.`);
  }
  return value;
}

const nextConfig: NextConfig = {
  async rewrites() {
    // beforeFiles, not the default afterFiles: on Vercel, afterFiles rewrites
    // run after this site has turned router prefetch requests into
    // `.segments/….segment.rsc` paths. The project would then receive the
    // converted path with the original headers, convert it again, and answer
    // 404. beforeFiles forwards the request unchanged.
    const beforeFiles = zones.flatMap(({ path, originEnv }) => {
      const origin = zoneOrigin(originEnv);
      if (!origin) return [];
      return [
        { source: path, destination: `${origin}${path}` },
        { source: `${path}/:path+`, destination: `${origin}${path}/:path+` },
      ];
    });
    return { beforeFiles, afterFiles: [], fallback: [] };
  },
};

export default nextConfig;
