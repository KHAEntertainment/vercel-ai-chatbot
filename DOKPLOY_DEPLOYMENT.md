# Dokploy Deployment Guide

This guide explains how to deploy the AI Chatbot application using Dokploy with the included Nixpacks configuration.

## Prerequisites

1. A Dokploy instance (self-hosted or cloud)
2. PostgreSQL database
3. Redis instance (optional but recommended for performance)
4. Vercel Blob storage account (or alternative S3-compatible storage)

## Required Environment Variables

Configure the following environment variables in Dokploy before deployment:

### Essential Variables

| Variable | Description | How to Get |
|----------|-------------|------------|
| `AUTH_SECRET` | Authentication secret for NextAuth.js | Generate: `openssl rand -base64 32` or visit https://generate-secret.vercel.app/32 |
| `POSTGRES_URL` | PostgreSQL connection string | Format: `postgresql://user:password@host:port/database` |
| `AI_GATEWAY_API_KEY` | AI Gateway API key (required for non-Vercel deployments) | Obtain from your AI provider or Vercel AI Gateway |
| `BLOB_READ_WRITE_TOKEN` | Vercel Blob storage token | Create at https://vercel.com/docs/storage/vercel-blob |
| `REDIS_URL` | Redis connection string (optional) | Format: `redis://username:password@host:port` |

### Optional Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Application port | `3000` |
| `NODE_ENV` | Node environment | `production` |
| `NEXT_TELEMETRY_DISABLED` | Disable Next.js telemetry | `1` |

## Deployment Steps

### 1. Create a New Application in Dokploy

1. Log in to your Dokploy dashboard
2. Click "Create Application"
3. Choose "Git Repository" as the source
4. Connect your repository containing this codebase

### 2. Configure Build Settings

Dokploy will automatically detect the `nixpacks.toml` file and use it for building. The configuration includes:

- **Node.js Version**: 20.x
- **Package Manager**: pnpm 9.12.3
- **Build Process**: Automatically runs database migrations before building

### 3. Set Environment Variables

1. Navigate to the "Environment" tab in your Dokploy application
2. Add all required environment variables listed above
3. Save the configuration

### 4. Configure Database

#### Option A: Use Dokploy's Built-in PostgreSQL

1. In Dokploy, create a new PostgreSQL database
2. Copy the connection string
3. Add it as `POSTGRES_URL` environment variable

#### Option B: Use External PostgreSQL

1. Ensure your PostgreSQL instance is accessible from Dokploy
2. Create a new database for the application
3. Use the connection string format: `postgresql://user:password@host:port/database`

### 5. Configure Redis (Optional)

#### Option A: Use Dokploy's Built-in Redis

1. In Dokploy, create a new Redis instance
2. Copy the connection string
3. Add it as `REDIS_URL` environment variable

#### Option B: Use External Redis

1. Use the connection string format: `redis://username:password@host:port`
2. Add it as `REDIS_URL` environment variable

### 6. Deploy

1. Click "Deploy" in Dokploy
2. Monitor the build logs
3. The deployment process will:
   - Install dependencies with pnpm
   - Run database migrations
   - Build the Next.js application
   - Start the production server

### 7. Verify Deployment

1. Once deployed, access your application via the provided Dokploy URL
2. Test the authentication flow
3. Verify that the chat functionality works
4. Check that file uploads work (tests Blob storage)

## Database Migrations

Database migrations run automatically during the build process via the command:
```bash
pnpm db:migrate
```

This is configured in the `nixpacks.toml` file and runs before the Next.js build.

### Manual Migration (if needed)

If you need to run migrations manually:

1. Access the Dokploy application shell
2. Run: `pnpm db:migrate`

## Troubleshooting

### Build Failures

**Issue**: Build fails during dependency installation
- **Solution**: Ensure pnpm version 9.12.3 is being used (check nixpacks.toml)

**Issue**: Migration fails
- **Solution**: Verify `POSTGRES_URL` is correct and database is accessible

**Issue**: AI Gateway authentication errors
- **Solution**: Ensure `AI_GATEWAY_API_KEY` is set for non-Vercel deployments

### Runtime Issues

**Issue**: Application crashes on startup
- **Solution**: Check that all required environment variables are set

**Issue**: Database connection errors
- **Solution**: Verify PostgreSQL connection string and network accessibility

**Issue**: File upload failures
- **Solution**: Verify `BLOB_READ_WRITE_TOKEN` is valid

**Issue**: Slow performance
- **Solution**: Configure Redis for caching by setting `REDIS_URL`

### Viewing Logs

In Dokploy:
1. Navigate to your application
2. Click on "Logs" tab
3. View real-time logs for debugging

## Performance Optimization

### Recommended Settings

1. **Enable Redis**: Significantly improves performance for chat history and caching
2. **Database Connection Pooling**: Configure your PostgreSQL instance with connection pooling
3. **CDN**: Use Dokploy's CDN features for static assets
4. **Health Checks**: Configure health checks on `/api/health` (if available)

### Scaling

To scale the application:

1. In Dokploy, increase the number of replicas
2. Ensure your PostgreSQL database can handle concurrent connections
3. Use Redis to share session state across instances

## Alternative Storage Options

If you don't want to use Vercel Blob storage, you can modify the application to use:

- **S3-compatible storage** (MinIO, DigitalOcean Spaces, etc.)
- **Cloudflare R2**
- **Local file storage** (not recommended for production)

Update the storage configuration in the application code accordingly.

## Security Considerations

1. **Secrets Management**: Use Dokploy's built-in secrets management
2. **HTTPS**: Ensure your Dokploy instance serves traffic over HTTPS
3. **Database Access**: Restrict PostgreSQL access to Dokploy's IP addresses
4. **Environment Variables**: Never commit `.env` files to version control

## Rollback

To rollback to a previous version:

1. In Dokploy, navigate to "Deployments" tab
2. Select a previous successful deployment
3. Click "Redeploy"

## Continuous Deployment

To enable automatic deployments:

1. In Dokploy, go to application settings
2. Enable "Auto Deploy" for your branch
3. Each push to the branch will trigger a new deployment

## Support

- **Dokploy Documentation**: https://docs.dokploy.com
- **Next.js Documentation**: https://nextjs.org/docs
- **AI SDK Documentation**: https://ai-sdk.dev/docs

## File Reference

- `nixpacks.toml` - Build and deployment configuration
- `.dockerignore` - Files excluded from the Docker build
- `package.json` - Dependencies and build scripts
- `drizzle.config.ts` - Database configuration
- `lib/db/migrate.ts` - Migration script
