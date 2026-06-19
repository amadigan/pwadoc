# Use an Alpine base image
FROM mcr.microsoft.com/vscode/devcontainers/base:alpine

# Install dependencies: bash, curl, texinfo, and Deno
RUN apk add --no-cache bash curl texinfo \
    && curl -fsSL https://deno.land/install.sh | bash \
    && mv /root/.deno/bin/deno /usr/local/bin/deno
