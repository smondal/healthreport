class R2Client
  def self.put(file_key, file_content)
    if Rails.env.development? || Rails.env.test?
      # Development: store in memory or local file
      store_locally(file_key, file_content)
    else
      # Production: store in Cloudflare R2
      store_in_r2(file_key, file_content)
    end
  rescue StandardError => e
    Rails.logger.error("R2 upload failed for #{file_key}: #{e.message}")
    raise
  end

  def self.get(file_key)
    if Rails.env.development? || Rails.env.test?
      # Development: retrieve from local storage
      retrieve_locally(file_key)
    else
      # Production: retrieve from R2
      retrieve_from_r2(file_key)
    end
  rescue StandardError => e
    Rails.logger.error("R2 download failed for #{file_key}: #{e.message}")
    raise
  end

  def self.delete(file_key)
    if Rails.env.development? || Rails.env.test?
      # Development: delete from local storage
      delete_locally(file_key)
    else
      # Production: delete from R2
      delete_from_r2(file_key)
    end
  rescue StandardError => e
    Rails.logger.error("R2 deletion failed for #{file_key}: #{e.message}")
    raise
  end

  private

  # Development storage (local filesystem)
  def self.store_locally(file_key, file_content)
    local_path = local_storage_path(file_key)
    FileUtils.mkdir_p(File.dirname(local_path))
    # Use binwrite for binary file content (PDFs, images, etc.)
    File.binwrite(local_path, file_content)
  end

  def self.retrieve_locally(file_key)
    local_path = local_storage_path(file_key)
    raise "File not found: #{file_key}" unless File.exist?(local_path)
    # Use binread for binary file content
    File.binread(local_path)
  end

  def self.delete_locally(file_key)
    local_path = local_storage_path(file_key)
    File.delete(local_path) if File.exist?(local_path)
  end

  def self.local_storage_path(file_key)
    File.join(Rails.root, 'tmp', 'r2_storage', file_key)
  end

  # Production storage (Cloudflare R2)
  def self.store_in_r2(file_key, file_content)
    # TODO: Implement R2 upload
    # Requires AWS SDK with R2 configuration
    # Example:
    # s3 = Aws::S3::Client.new(
    #   region: ENV['R2_REGION'],
    #   access_key_id: ENV['R2_ACCESS_KEY'],
    #   secret_access_key: ENV['R2_SECRET_KEY'],
    #   endpoint: ENV['R2_ENDPOINT']
    # )
    # s3.put_object(
    #   bucket: ENV['R2_BUCKET'],
    #   key: file_key,
    #   body: file_content
    # )

    raise NotImplementedError, "R2 storage not yet configured"
  end

  def self.retrieve_from_r2(file_key)
    # TODO: Implement R2 download
    raise NotImplementedError, "R2 storage not yet configured"
  end

  def self.delete_from_r2(file_key)
    # TODO: Implement R2 deletion
    raise NotImplementedError, "R2 storage not yet configured"
  end
end
