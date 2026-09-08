# Ruby on Rails Production Dockerfile
FROM ruby:3.3.0-slim

# Install system dependencies
RUN apt-get update && apt-get install -y \
  build-essential \
  curl \
  git \
  postgresql-client \
  libpq-dev \
  tzdata \
  && rm -rf /var/lib/apt/lists/*

# Set working directory
WORKDIR /app

# Copy Gemfile and Gemfile.lock
COPY Gemfile Gemfile.lock ./

# Install Ruby gems
RUN bundle install --without development test

# Copy application code
COPY . .

# Precompile assets (if any)
RUN mkdir -p /app/tmp/pids

# Expose port
EXPOSE 3000

# Health check
HEALTHCHECK --interval=10s --timeout=3s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:3000/up || exit 1

# Start the Rails server
CMD ["bundle", "exec", "puma", "-t", "5:5", "-p", "3000", "-e", "production"]
