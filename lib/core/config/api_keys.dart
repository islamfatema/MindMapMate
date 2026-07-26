class ApiKeys {
  const ApiKeys._();

  static const String openRouterApiKey = String.fromEnvironment(
    'OPENROUTER_API_KEY',
  );
}
