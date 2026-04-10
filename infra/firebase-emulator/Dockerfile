FROM node:20-slim

RUN apt-get update \
    && apt-get install -y --no-install-recommends openjdk-17-jre-headless \
    && rm -rf /var/lib/apt/lists/*

RUN npm install -g firebase-tools

WORKDIR /firebase
COPY firebase.json .

EXPOSE 9099 4000

CMD ["firebase", "emulators:start", "--only", "auth", "--project", "demo-portfolio"]
