class EntityExtractor {
  const EntityExtractor();

  Map<String, dynamic> extract(String prompt) {
    final text = prompt.toLowerCase();

    final entities = <String, dynamic>{};

    // Platform
    if (text.contains("facebook") || text.contains("fb")) {
      entities["platform"] = "facebook";
    }

    if (text.contains("instagram") || text.contains("insta")) {
      entities["platform"] = "instagram";
    }

    if (text.contains("tiktok")) {
      entities["platform"] = "tiktok";
    }

    if (text.contains("linkedin")) {
      entities["platform"] = "linkedin";
    }

    if (text.contains("youtube")) {
      entities["platform"] = "youtube";
    }

    // Contacts
    final contacts = [
      "mom",
      "mother",
      "dad",
      "father",
      "ammu",
      "amma",
      "abbu",
      "john",
      "sarah",
    ];

    for (final contact in contacts) {
      if (text.contains(contact)) {
        entities["contact"] = contact;
        break;
      }
    }

    return entities;
  }
}
