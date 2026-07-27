import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:flutter/foundation.dart';

class MemoryService {
  MemoryService();

  final FirebaseFirestore firestore = FirebaseFirestore.instance;

  static const String collection = "astra_memory";

  Future<void> saveMessage({required String role, required String text}) async {
    if (text.trim().isEmpty) return;

    try {
      await firestore.collection(collection).add({
        "role": role,
        "text": text.trim(),
        "time": FieldValue.serverTimestamp(),
      });
    } catch (e) {
      debugPrint("Memory Save Error: $e");
    }
  }

  Future<List<Map<String, dynamic>>> loadMessages({int limit = 20}) async {
    try {
      final snapshot = await firestore
          .collection(collection)
          .orderBy("time", descending: true)
          .limit(limit)
          .get();

      final List<Map<String, dynamic>> messages = [];

      for (final doc in snapshot.docs) {
        messages.add(Map<String, dynamic>.from(doc.data()));
      }

      return messages.reversed.toList();
    } catch (_) {
      return [];
    }
  }

  Future<List<Map<String, dynamic>>> loadRecentMessages({
    int limit = 10,
  }) async {
    return loadMessages(limit: limit);
  }

  Future<void> clearMemory() async {
    final snapshot = await firestore.collection(collection).get();

    final batch = firestore.batch();

    for (final doc in snapshot.docs) {
      batch.delete(doc.reference);
    }

    await batch.commit();
  }

  Future<int> totalMessages() async {
    final snapshot = await firestore.collection(collection).count().get();

    return snapshot.count ?? 0;
  }

  Future<bool> hasMemory() async {
    return (await totalMessages()) > 0;
  }
}
