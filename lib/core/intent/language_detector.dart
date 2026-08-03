enum LanguageType {
  english,
  bangla,
  banglish,
  hindi,
  urdu,
  arabic,
  spanish,
  french,
  german,
  chinese,
  japanese,
  korean,
  unknown,
}

class LanguageDetector {
  const LanguageDetector();

  LanguageType detect(String text) {
    final input = text.trim();

    // Bangla Unicode
    if (RegExp(r'[\u0980-\u09FF]').hasMatch(input)) {
      return LanguageType.bangla;
    }

    final lower = input.toLowerCase();

    // Banglish
    const banglishWords = [
      "ami",
      "amar",
      "tumi",
      "tomar",
      "ki",
      "koro",
      "dao",
      "koro",
      "banai",
      "banao",
      "ammu",
      "abbu",
      "vai",
      "bhai",
      "apu",
      "ekta",
      "lagbe",
      "ache",
      "nai",
    ];

    for (final word in banglishWords) {
      if (lower.contains(word)) {
        return LanguageType.banglish;
      }
    }

    // Arabic
    if (RegExp(r'[\u0600-\u06FF]').hasMatch(input)) {
      return LanguageType.arabic;
    }

    // Chinese
    if (RegExp(r'[\u4E00-\u9FFF]').hasMatch(input)) {
      return LanguageType.chinese;
    }

    // Japanese
    if (RegExp(r'[\u3040-\u30FF]').hasMatch(input)) {
      return LanguageType.japanese;
    }

    // Korean
    if (RegExp(r'[\uAC00-\uD7AF]').hasMatch(input)) {
      return LanguageType.korean;
    }

    return LanguageType.english;
  }
}
