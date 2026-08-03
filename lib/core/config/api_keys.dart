class ApiKeys {
  static const String openRouterApiKey = String.fromEnvironment(
    'OPENROUTER_API_KEY',
  );

  static const String openAiApiKey = String.fromEnvironment('OPENAI_API_KEY');

  static const String tavilyApiKey = String.fromEnvironment('TAVILY_API_KEY');
}
