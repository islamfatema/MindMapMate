import 'package:cloud_firestore/cloud_firestore.dart';

class UserMemoryService {
  UserMemoryService();

  final FirebaseFirestore firestore = FirebaseFirestore.instance;

  static const String collection = "user_memory";

  Future<void> saveMemory({required String key, required String value}) async {
    await firestore.collection(collection).doc(key).set({
      "value": value,
      "updatedAt": FieldValue.serverTimestamp(),
    });
  }

  Future<String?> getMemory(String key) async {
    final doc = await firestore.collection(collection).doc(key).get();

    if (!doc.exists) return null;

    return doc.data()?["value"]?.toString();
  }

  Future<void> deleteMemory(String key) async {
    await firestore.collection(collection).doc(key).delete();
  }

  Future<Map<String, String>> getAllMemory() async {
    final snapshot = await firestore.collection(collection).get();

    final Map<String, String> memory = {};

    for (final doc in snapshot.docs) {
      final data = doc.data();

      memory[doc.id] = data["value"]?.toString() ?? "";
    }

    return memory;
  }
}
