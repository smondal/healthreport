# Ruby on Rails Production Dockerfile
FROM ruby:3.3.4-slim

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
RUN bundle install --without development test --jobs 4

# Copy application code
COPY . .

# Create required directories
RUN mkdir -p /app/tmp/pids /app/log

# Create non-root user for security
RUN useradd -m -u 1000 rails && chown -R rails:rails /app
USER rails

# Expose port
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
  CMD curl -f http://localhost:3000/up || exit 1

# Start the Rails server
CMD ["bundle", "exec", "puma", "-t", "5:5", "-p", "3000", "-e", "production"]
