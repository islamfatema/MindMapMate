class LanguageService {
  LanguageService._();

  static String detectLanguage(String text) {
    final input = text.trim().toLowerCase();

    if (input.isEmpty) {
      return "English";
    }

    // Bangla Unicode
    if (RegExp(r'[\u0980-\u09FF]').hasMatch(input)) {
      return "Bangla";
    }

    // Banglish
    const banglishWords = [
      "ami",
      "amar",
      "tumi",
      "tomar",
      "ki",
      "kemon",
      "kothay",
      "kobe",
      "keno",
      "bangladesh",
      "dhaka",
      "valo",
      "bhalo",
      "na",
      "haan",
      "hmm",
      "accha",
      "acha",
      "bolo",
      "dao",
      "kor",
      "koro",
      "pari",
      "lagbe",
      "laglo",
      "shob",
      "ekta",
      "duita",
      "bhai",
    ];

    for (final word in banglishWords) {
      if (input.contains(word)) {
        return "Bangla";
      }
    }

    // Hindi
    if (RegExp(r'[\u0900-\u097F]').hasMatch(input)) {
      return "Hindi";
    }

    // Arabic
    if (RegExp(r'[\u0600-\u06FF]').hasMatch(input)) {
      return "Arabic";
    }

    // Chinese
    if (RegExp(r'[\u4E00-\u9FFF]').hasMatch(input)) {
      return "Chinese";
    }

    // Japanese
    if (RegExp(r'[\u3040-\u30FF]').hasMatch(input)) {
      return "Japanese";
    }

    // Korean
    if (RegExp(r'[\uAC00-\uD7AF]').hasMatch(input)) {
      return "Korean";
    }

    return "English";
  }
}
