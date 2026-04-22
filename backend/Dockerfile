FROM node:18-bullseye

# Install ffmpeg for video frame extraction
RUN apt-get update && apt-get install -y --fix-missing ffmpeg

WORKDIR /usr/src/app

COPY package*.json ./
RUN npm install

COPY . .

# Run server and workers in background
CMD ["sh", "-c", "npm start & npm run worker:protect & npm run worker:detect"]
