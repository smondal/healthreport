class RAGRetriever
  # Retrieve relevant medical knowledge articles based on findings
  # Returns structured knowledge context for AI prompts

  def self.retrieve_for_findings(findings, limit: 10)
    queries = extract_queries_from_findings(findings)
    knowledge = retrieve_by_queries(queries, limit)
    format_for_prompt(knowledge)
  end

  def self.retrieve_for_analysis(report_analysis, limit: 10)
    queries = extract_queries_from_analysis(report_analysis)
    knowledge = retrieve_by_queries(queries, limit)
    format_for_prompt(knowledge)
  end

  private

  def self.extract_queries_from_findings(findings)
    # Extract keywords from test names and conditions
    queries = []

    if findings.is_a?(Array)
      findings.each do |finding|
        if finding.is_a?(Hash)
          queries << finding['test_name'] if finding['test_name']
          queries << finding['status'] if finding['status']
        end
      end
    end

    queries.compact.uniq.take(5)
  end

  def self.extract_queries_from_analysis(analysis)
    # Extract keywords from analysis summary and conditions
    queries = []

    if analysis.is_a?(Hash)
      # Get condition names if available
      if analysis['possible_conditions'].is_a?(Array)
        analysis['possible_conditions'].each do |condition|
          queries << condition['name'] if condition.is_a?(Hash) && condition['name']
          queries << condition['condition'] if condition.is_a?(Hash) && condition['condition']
        end
      end

      # Get keywords from summary
      if analysis['summary']
        keywords = extract_keywords(analysis['summary'])
        queries.concat(keywords)
      end
    end

    queries.compact.uniq.take(5)
  end

  def self.extract_keywords(text)
    # Extract important medical keywords from text
    medical_keywords = {
      'diabetes' => 'diabetes',
      'hypertension' => 'hypertension',
      'heart' => 'cardiovascular',
      'anemia' => 'anemia',
      'thyroid' => 'thyroid',
      'kidney' => 'kidney',
      'glucose' => 'diabetes',
      'cholesterol' => 'cholesterol',
      'blood pressure' => 'hypertension',
      'hemoglobin' => 'anemia'
    }

    keywords = []
    medical_keywords.each do |pattern, keyword|
      keywords << keyword if text.downcase.include?(pattern)
    end

    keywords.uniq
  end

  def self.retrieve_by_queries(queries, limit)
    return [] if queries.blank?

    # Search by tags first (most relevant)
    by_tags = MedicalKnowledge
      .search_by_tags(queries)
      .limit(limit / 2)

    # Search by keyword as fallback
    by_keyword = MedicalKnowledge
      .search_by_keyword(queries.first)
      .where.not(id: by_tags.map(&:id))
      .limit(limit - by_tags.count)

    (by_tags + by_keyword).uniq.take(limit)
  end

  def self.format_for_prompt(knowledge_articles)
    # Format articles for inclusion in AI prompt
    return "" if knowledge_articles.blank?

    formatted = "## Medical Knowledge Context (from trusted sources):\n\n"

    knowledge_articles.each_with_index do |article, index|
      formatted += "### #{index + 1}. #{article.title}\n"
      formatted += "**Source:** #{article.source.name if article.source}\n"
      formatted += "**Category:** #{article.category}\n"
      formatted += "**Tags:** #{article.tags.join(', ')}\n\n"
      formatted += "#{article.content}\n\n"
    end

    formatted
  end
end
