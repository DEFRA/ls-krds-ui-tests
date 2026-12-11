# Minimal Debian-based Node 24 image (does not include curl/unzip by default)
FROM node:24.22.3-slim

ENV TZ="Europe/London"

USER root

# Install curl and unzip (-qq = quiet, -y = auto-confirm) to fetch and extract AWS CLI
RUN apt-get update -qq \
    && apt-get install -qqy \
    curl \
    unzip

# Install AWS CLI v2 so ./bin/publish-tests.sh can upload Playwright reports to S3 in CDP
RUN curl "https://awscli.amazonaws.com/awscli-exe-linux-x86_64.zip" -o "awscliv2.zip" \
    && unzip awscliv2.zip \
    && ./aws/install \
    && rm -rf awscliv2.zip aws

WORKDIR /app

# Install dependencies and Playwright's Chromium browser + OS libraries
COPY package.json package-lock.json* ./
RUN npm ci || npm install
RUN npx playwright install --with-deps chromium

# Copy test suite files and run via CDP entrypoint (overridden by `npm test` in compose.yml)
COPY . .

ENTRYPOINT [ "./entrypoint.sh" ]
