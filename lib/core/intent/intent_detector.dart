import 'entity_extractor.dart';
import 'intent_result.dart';
import 'intent_type.dart';

class IntentDetector {
  const IntentDetector();

  IntentResult detect(String prompt) {
    final text = prompt.trim().toLowerCase();
    final entities = const EntityExtractor().extract(prompt);

    // PHONE CALL
    if (_contains(text, [
      "call",
      "phone",
      "dial",
      "ring",
      "phone dao",
      "call dao",
      "call koro",
      "phone koro",
      "কল",
      "ফোন",
      "কল দাও",
      "ফোন দাও",
    ])) {
      return IntentResult(
        type: IntentType.phoneCall,
        originalPrompt: prompt,
        entities: entities,
      );
    }

    // SMS
    if (_contains(text, [
      "sms",
      "text",
      "message",
      "send message",
      "বার্তা",
      "মেসেজ",
      "এসএমএস",
    ])) {
      return IntentResult(
        type: IntentType.sms,
        originalPrompt: prompt,
        entities: entities,
      );
    }

    // EMAIL
    if (_contains(text, [
      "email",
      "mail",
      "gmail",
      "send email",
      "ইমেইল",
      "মেইল",
    ])) {
      return IntentResult(
        type: IntentType.email,
        originalPrompt: prompt,
        entities: entities,
      );
    }

    // BUILD APP
    if (_contains(text, [
      "build app",
      "create app",
      "make app",
      "flutter",
      "android app",
      "ios app",
      "অ্যাপ বানাও",
      "অ্যাপ তৈরি",
      "app banao",
      "app banai",
    ])) {
      return IntentResult(
        type: IntentType.buildApp,
        originalPrompt: prompt,
        entities: entities,
      );
    }

    // CODE
    if (_contains(text, [
      "code",
      "coding",
      "program",
      "debug",
      "bug",
      "flutter code",
      "dart",
      "python",
      "java",
      "javascript",
    ])) {
      return IntentResult(
        type: IntentType.code,
        originalPrompt: prompt,
        entities: entities,
      );
    }

    // SEARCH
    if (_contains(text, [
      "search",
      "find",
      "look up",
      "google",
      "who is",
      "what is",
      "weather",
      "news",
      "খুঁজে",
      "সার্চ",
    ])) {
      return IntentResult(
        type: IntentType.search,
        originalPrompt: prompt,
        entities: entities,
      );
    }

    // IMAGE
    if (_contains(text, [
      "image",
      "photo",
      "picture",
      "logo",
      "draw",
      "generate image",
      "ছবি",
      "লোগো",
    ])) {
      return IntentResult(
        type: IntentType.image,
        originalPrompt: prompt,
        entities: entities,
      );
    }

    // VIDEO
    if (_contains(text, ["video", "reel", "short", "youtube video", "ভিডিও"])) {
      return IntentResult(
        type: IntentType.video,
        originalPrompt: prompt,
        entities: entities,
      );
    }

    // MUSIC
    if (_contains(text, ["music", "song", "lyrics", "beat", "গান", "মিউজিক"])) {
      return IntentResult(
        type: IntentType.music,
        originalPrompt: prompt,
        entities: entities,
      );
    }

    // TRANSLATE
    if (_contains(text, [
      "translate",
      "translation",
      "বাংলায়",
      "english",
      "অনুবাদ",
    ])) {
      return IntentResult(
        type: IntentType.translate,
        originalPrompt: prompt,
        entities: entities,
      );
    }

    // DEFAULT CHAT
    return IntentResult(
      type: IntentType.chat,
      originalPrompt: prompt,
      entities: entities,
    );
  }

  bool _contains(String text, List<String> keywords) {
    for (final keyword in keywords) {
      if (text.contains(keyword.toLowerCase())) {
        return true;
      }
    }
    return false;
  }
}
