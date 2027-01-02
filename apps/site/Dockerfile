# The landing site (apps/site, Astro) as a static nginx container.
# Build: docker build -f apps/site/Dockerfile .   Run with SITE_APP_URL set to the
# web app's origin (e.g. https://app.openvalens.com): the app's old paths on this
# domain (sign-in links, /rpc, /api, app routes) are redirected there; any other
# unknown path gets the site's 404 page.
FROM oven/bun:1.4.2 AS builder
WORKDIR /app
# The whole workspace, so the lockfile resolves; only the site's and the root's
# dependencies are installed (the root links @openvalens/config, which the
# tsconfig files of the packages the site imports extend). The build reads the release notes (/changelog, #446), the
# device allowlist, statuses, platform support and capabilities (/devices and
# the hubs and model pages under it, #445, #586), the root package.json
# (the version in the JSON-LD, #581) and the comparison research
# (docs/research/comparisons, /compare, #589) from the repository, and renders
# the guides in docs/help and docs/self-hosting and docs/reference/mcp-tools.json
# (#587, #588, #590), with facts from .github/workflows/publish-images.yml and
# deploy/compose.yml: `COPY . .` brings them all (.dockerignore keeps docs/).
COPY . .
RUN --mount=type=cache,target=/root/.bun/install/cache \
  bun install --frozen-lockfile --filter openvalens --filter site --ignore-scripts
ARG PLAY_APP_SIGNING_SHA256
RUN cd apps/site && bun scripts/build.ts dist \
  && awk '/^  [A-Za-z-]+: /{ line=$0; sub(/^  /, "", line); i=index(line, ": "); name=substr(line, 1, i-1); v=substr(line, i+2); gsub(/"/, "\\\"", v); printf "add_header %s \"%s\" always;\n", name, v }' dist/_headers > /app/security-headers.conf \
  && rm dist/_headers

FROM nginx:1.29-alpine AS runner
ENV SITE_APP_URL="" \
    NGINX_ENTRYPOINT_LOCAL_RESOLVERS=1
COPY --from=builder /app/apps/site/dist /usr/share/nginx/html
COPY --from=builder /app/security-headers.conf /etc/nginx/site-security-headers.conf
COPY apps/site/deploy/default.conf.template /etc/nginx/templates/default.conf.template
EXPOSE 80
