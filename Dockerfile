FROM node:22-alpine AS frontend
WORKDIR /src
COPY frontend/package*.json ./
RUN if [ -f package-lock.json ]; then npm ci --no-audit --no-fund; else npm install --no-audit --no-fund; fi
COPY frontend/ ./
RUN npm run build

FROM alpine:3.23
ARG PB_VERSION=0.43.0
ARG TARGETARCH
ARG ENF_WITH_CLAMAV=0
RUN apk add --no-cache ca-certificates unzip curl \
    && if [ "$ENF_WITH_CLAMAV" = "1" ]; then apk add --no-cache clamav-scanner freshclam; fi \
    && case "${TARGETARCH:-amd64}" in amd64|arm64) arch="${TARGETARCH:-amd64}" ;; *) exit 1 ;; esac \
    && curl --fail --location --retry 3 "https://ganigeorgiev.com/meta/pocketbase/pocketbase/download/v${PB_VERSION}/pocketbase_${PB_VERSION}_linux_${arch}.zip" -o /tmp/pb.zip \
    && unzip /tmp/pb.zip -d /pb \
    && rm /tmp/pb.zip \
    && addgroup -S enf && adduser -S -G enf enf \
    && mkdir -p /pb/pb_data /pb/clamav && chown -R enf:enf /pb
WORKDIR /pb
COPY --chown=enf:enf backend/pb_migrations/ ./pb_migrations/
COPY --chown=enf:enf backend/pb_hooks/ ./pb_hooks/
COPY --chown=enf:enf scripts/update-antivirus.sh ./update-antivirus.sh
COPY --from=frontend --chown=enf:enf /src/dist/ ./pb_public/
USER enf
EXPOSE 8090
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s CMD curl -fsS http://127.0.0.1:8090/api/health || exit 1
CMD ["/pb/pocketbase", "serve", "--http=0.0.0.0:8090"]
