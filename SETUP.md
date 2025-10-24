# Setup Guide

## Step-by-Step Installation

### 1. System Requirements

**Minimum:**
- Node.js 20+
- 16GB RAM
- PostgreSQL 16+
- Redis 7+

**Recommended:**
- Node.js 20+
- 32GB+ RAM
- NVIDIA GPU (12GB+ VRAM for AI models)
- PostgreSQL 16+
- Redis 7+
- 100GB+ SSD storage

### 2. Install Dependencies

#### macOS
```bash
# Install Homebrew (if not installed)
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Install required packages
brew install node postgresql@16 redis ffmpeg

# Start services
brew services start postgresql@16
brew services start redis
```

#### Ubuntu/Debian
```bash
# Update package list
sudo apt update

# Install Node.js 20
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# Install PostgreSQL
sudo apt install -y postgresql-16 postgresql-contrib

# Install Redis
sudo apt install -y redis-server

# Install FFmpeg
sudo apt install -y ffmpeg

# Start services
sudo systemctl start postgresql
sudo systemctl start redis-server
```

### 3. Clone and Install

```bash
# Clone repository
git clone <repository-url>
cd ai-video

# Install Node dependencies
npm install
```

### 4. Database Setup

```bash
# Create database
createdb ai_video

# Or using psql
psql -U postgres
CREATE DATABASE ai_video;
\q

# Update .env with connection string
DATABASE_URL="postgresql://postgres:password@localhost:5432/ai_video"

# Generate Prisma Client
npm run prisma:generate

# Run migrations
npm run prisma:migrate
```

### 5. AI Services Setup

#### Option A: Docker (Recommended)

```bash
# Start all AI services
npm run docker:up

# Check services are running
docker ps

# Pull Llama 3 model for Ollama
docker exec -it ai-video-ollama ollama pull llama3

# View logs
npm run docker:logs
```

#### Option B: Manual Installation

**Ollama (Llama 3)**
```bash
# Install Ollama
curl https://ollama.ai/install.sh | sh

# Pull Llama 3
ollama pull llama3

# Start server
ollama serve
```

**Stable Diffusion WebUI**
```bash
git clone https://github.com/AUTOMATIC1111/stable-diffusion-webui.git
cd stable-diffusion-webui
./webui.sh --api --listen
```

### 6. Configuration

Create `.env` file:

```bash
cp .env.example .env
```

**Minimal Configuration:**
```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/ai_video"
REDIS_URL="redis://localhost:6379"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="generate-with-openssl-rand-base64-32"

# Self-hosted AI (if using Docker Compose)
OLLAMA_BASE_URL="http://localhost:11434"
BARK_API_URL="http://localhost:8000"
STABLE_DIFFUSION_URL="http://localhost:7860"
```

**Full Configuration with Optional Services:**
```env
# Core
DATABASE_URL="postgresql://postgres:password@localhost:5432/ai_video"
REDIS_URL="redis://localhost:6379"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-here"

# Self-hosted AI
OLLAMA_BASE_URL="http://localhost:11434"
OLLAMA_MODEL="llama3"
BARK_API_URL="http://localhost:8000"
WHISPER_API_URL="http://localhost:8001"
STABLE_DIFFUSION_URL="http://localhost:7860"
STABLE_VIDEO_DIFFUSION_URL="http://localhost:7861"
SADTALKER_API_URL="http://localhost:8002"
YOLO_API_URL="http://localhost:8003"
REMBG_API_URL="http://localhost:8004"

# Paid API alternatives
OPENAI_API_KEY="sk-..."
ELEVENLABS_API_KEY="..."
REPLICATE_API_TOKEN="..."

# Stock Media
PEXELS_API_KEY="..."
PIXABAY_API_KEY="..."

# Storage
UPLOAD_DIR="./public/uploads"
MAX_FILE_SIZE="100000000"
```

### 7. First Run

```bash
# Terminal 1: Start Next.js dev server
npm run dev

# Terminal 2: Start worker processes
npm run worker

# Terminal 3 (optional): Monitor Docker logs
npm run docker:logs
```

### 8. Create First User

Visit http://localhost:3000 and register. The first user will be automatically assigned the ADMIN role.

### 9. Test Video Generation

1. Log in with admin account
2. Create a new project (optional)
3. Click "Create Video"
4. Enter prompt: "A video about the benefits of exercise"
5. Wait for processing (check worker terminal for progress)
6. View generated video

## Troubleshooting

### PostgreSQL Connection Failed
```bash
# Check if PostgreSQL is running
psql -U postgres

# If password authentication fails, edit pg_hba.conf
sudo nano /etc/postgresql/16/main/pg_hba.conf
# Change 'peer' to 'md5' for local connections
sudo systemctl restart postgresql
```

### Redis Connection Failed
```bash
# Check if Redis is running
redis-cli ping
# Should return: PONG

# Start Redis if not running
sudo systemctl start redis-server  # Linux
brew services start redis          # macOS
```

### Ollama Not Responding
```bash
# Check if Ollama is running
curl http://localhost:11434/api/tags

# Restart Ollama
docker restart ai-video-ollama  # Docker
ollama serve                    # Manual install
```

### GPU Not Detected in Docker
```bash
# Install NVIDIA Container Toolkit
distribution=$(. /etc/os-release;echo $ID$VERSION_ID)
curl -s -L https://nvidia.github.io/nvidia-docker/gpgkey | sudo apt-key add -
curl -s -L https://nvidia.github.io/nvidia-docker/$distribution/nvidia-docker.list | sudo tee /etc/apt/sources.list.d/nvidia-docker.list

sudo apt-get update
sudo apt-get install -y nvidia-container-toolkit
sudo systemctl restart docker
```

### Worker Not Processing Jobs
```bash
# Check Redis connection
redis-cli ping

# Check worker logs
# Look for errors in terminal running 'npm run worker'

# Clear stuck jobs
redis-cli FLUSHALL
```

### Prisma Client Not Generated
```bash
npm run prisma:generate
```

## Performance Tips

### 1. GPU Memory Management

If running multiple AI models:
```yaml
# In docker-compose.yml, limit GPU memory per service
environment:
  - CUDA_VISIBLE_DEVICES=0
  - PYTORCH_CUDA_ALLOC_CONF=max_split_size_mb:512
```

### 2. Worker Concurrency

Edit worker files to adjust concurrency:
```typescript
// src/lib/queue/workers/image-generation.worker.ts
concurrency: 1  // Reduce for GPU-intensive tasks
```

### 3. Redis Memory

Configure Redis maxmemory:
```bash
redis-cli CONFIG SET maxmemory 2gb
redis-cli CONFIG SET maxmemory-policy allkeys-lru
```

### 4. Database Connection Pool

Edit prisma schema:
```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
  pool_timeout = 20
  connection_limit = 10
}
```

## Production Deployment

### 1. Build Application

```bash
npm run build
```

### 2. Environment Variables

Set production environment variables:
- Change `NEXTAUTH_SECRET` to a secure random string
- Use production database URL
- Configure proper storage for uploads
- Set up CDN for media assets

### 3. Process Management

Use PM2 for process management:
```bash
npm install -g pm2

# Start app
pm2 start npm --name "ai-video-app" -- start

# Start worker
pm2 start npm --name "ai-video-worker" -- run worker

# Save configuration
pm2 save
pm2 startup
```

### 4. Reverse Proxy (Nginx)

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### 5. SSL Certificate

```bash
sudo certbot --nginx -d your-domain.com
```

## Next Steps

- Configure stock media API keys
- Set up cloud storage (AWS S3, Cloudflare R2)
- Configure social media OAuth
- Set up monitoring (Sentry, LogRocket)
- Configure backups
- Set up CDN for assets

## Getting Help

- Check logs: `npm run docker:logs`
- Database GUI: `npm run prisma:studio`
- Redis CLI: `redis-cli monitor`
- GitHub Issues: [repository-url]
