class RagRetriever
  # Retrieve medical knowledge for specific lab findings
  # @param findings [Array<Hash>] Lab findings with test_name, value, unit
  # @param limit [Integer] Number of articles to retrieve
  # @return [String] Formatted context for AI prompt
  def self.retrieve_for_findings(findings, limit: 5)
    # Build query from findings
    test_names = findings.map { |f| f['test_name'] || f[:test_name] }.compact.join(", ")
    articles = retrieve_relevant_knowledge(test_names, limit:)
    build_context(articles)
  rescue => e
    Rails.logger.warn("RAG retriever error: #{e.message}")
    ""
  end

  # Search for relevant medical knowledge articles based on findings
  # @param query [String] Lab findings or medical data to search for
  # @param limit [Integer] Number of articles to retrieve
  # @return [Array<Hash>] Relevant medical knowledge articles
  def self.retrieve_relevant_knowledge(query, limit: 5)
    # If no embedding available, return empty array (will use default analysis)
    return [] if query.blank?

    # Try to get embedding for the query
    begin
      embedding = generate_embedding(query)
      
      # If we have embeddings, search similar articles
      if embedding.present?
        search_articles_by_embedding(embedding, limit)
      else
        search_articles_by_keyword(query, limit)
      end
    rescue => e
      Rails.logger.warn("RAG retriever error: #{e.message}")
      # Fallback to keyword search
      search_articles_by_keyword(query, limit)
    end
  end

  # Generate embedding for text using Claude (or fallback to semantic search)
  # @param text [String] Text to embed
  # @return [Array<Float>] Embedding vector or nil
  def self.generate_embedding(text)
    return nil if text.blank?

    # Use Claude API if available
    if ENV['ANTHROPIC_API_KEY'].present?
      begin
        # For now, use a simpler approach - Claude doesn't have native embeddings
        # We'll use keyword-based search instead
        nil
      rescue => e
        Rails.logger.warn("Failed to generate embedding: #{e.message}")
        nil
      end
    end
  rescue => e
    Rails.logger.warn("Embedding generation failed: #{e.message}")
    nil
  end

  # Search articles by embedding similarity (used on Supabase with pgvector)
  # @param embedding [Array<Float>] Query embedding
  # @param limit [Integer] Number of results
  # @return [Array<Hash>] Relevant articles
  def self.search_articles_by_embedding(embedding, limit)
    # Convert embedding to pgvector format if needed
    return [] if embedding.blank?

    begin
      articles = MedicalKnowledge.verified
        .search_similar(embedding, limit:, threshold: 0.5)
        .map { |article| format_article(article) }
      
      Rails.logger.info("Found #{articles.length} relevant articles via embedding")
      articles
    rescue => e
      Rails.logger.warn("Embedding search failed: #{e.message}, falling back to keyword search")
      []
    end
  end

  # Keyword-based search for articles (local fallback)
  # @param query [String] Search query
  # @param limit [Integer] Number of results
  # @return [Array<Hash>] Relevant articles
  def self.search_articles_by_keyword(query, limit)
    return [] if query.blank?

    begin
      # Search by category and content keywords
      keywords = extract_keywords(query)
      
      articles = MedicalKnowledge.verified
        .where("content ILIKE ? OR title ILIKE ?", "%#{keywords.first}%", "%#{keywords.first}%")
        .limit(limit)
        .map { |article| format_article(article) }
      
      Rails.logger.info("Found #{articles.length} relevant articles via keywords")
      articles
    rescue => e
      Rails.logger.warn("Keyword search failed: #{e.message}")
      []
    end
  end

  # Format article for inclusion in AI prompt
  # @param article [MedicalKnowledge] Article record
  # @return [Hash] Formatted article
  def self.format_article(article)
    {
      title: article.title,
      category: article.category,
      content: article.content,
      source: article.source,
      verified: article.verified_by.present?,
      tags: article.tags
    }
  end

  # Extract key terms from medical findings
  # @param text [String] Raw medical findings
  # @return [Array<String>] Extracted keywords
  def self.extract_keywords(text)
    return [] if text.blank?

    # Extract common medical test names and conditions
    keywords = []
    
    # Look for test names
    test_names = %w[HbA1c glucose hemoglobin hematocrit creatinine bilirubin ALT AST cholesterol triglycerides platelet RBC WBC]
    keywords += test_names.select { |test| text.include?(test) }
    
    # If no test names found, use first few words
    keywords = text.split.first(3) if keywords.empty?
    
    keywords
  end

  # Build context string for AI analysis
  # @param articles [Array<Hash>] Retrieved articles
  # @return [String] Formatted context for prompt
  def self.build_context(articles)
    return "" if articles.empty?

    context = "## Medical Knowledge Base Context\n\n"
    context += "The following information from medical sources may be relevant:\n\n"
    
    articles.each_with_index do |article, index|
      context += "### #{index + 1}. #{article[:title]} (#{article[:source]})\n"
      context += "**Category:** #{article[:category]}\n"
      context += "#{article[:content]}\n\n"
    end
    
    context
  end
end
